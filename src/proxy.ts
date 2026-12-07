import { NextResponse, type NextRequest } from 'next/server';
import { clearSessionCookies, isSecureRequest, TOKEN_COOKIE, WELCOME_COOKIE, welcomeCookieOptions } from './shared/server/auth/cookies';
import { isMockingEnabled } from './shared/server/auth/mocking';
import { isProtectedPath, isPublicPath, normalizePath, sanitizeReturnTo } from './shared/server/auth/routes';
import { validateToken } from './shared/server/auth/validateToken';

const HOME = '/home/';
const LOGIN = '/auth';
const OAUTH_CALLBACK = '/auth/callback/';

function parseOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.origin : null;
  } catch {
    return null;
  }
}

function getConfiguredDefaultOrigin(): string | null {
  return (
    parseOrigin(process.env.PUBLIC_ORIGIN) ??
    parseOrigin(process.env.NEXT_PUBLIC_LOGIN_REDIRECT_URL) ??
    parseOrigin(process.env.LOGIN_REDIRECT_URL)
  );
}

function getTrustedOrigins(): Set<string> {
  const configured = [
    process.env.PUBLIC_ORIGIN,
    process.env.NEXT_PUBLIC_LOGIN_REDIRECT_URL,
    process.env.LOGIN_REDIRECT_URL,
    ...(process.env.TRUSTED_ORIGINS?.split(',') ?? [])
  ];
  const origins = new Set<string>();
  for (const entry of configured) {
    const origin = parseOrigin(entry);
    if (origin) origins.add(origin);
  }
  return origins;
}

function getCandidateOrigin(request: NextRequest, requestUrl: URL): string | null {
  const rawHost = request.headers.get('host')?.split(',')[0]?.trim();
  if (!rawHost || /[\u0000-\u001f\u007f\\/\s]/.test(rawHost)) return null;

  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  const protocol =
    forwardedProto === 'http' || forwardedProto === 'https' ? `${forwardedProto}:` : requestUrl.protocol;

  try {
    const parsed = new URL(`${protocol}//${rawHost}`);
    if (parsed.pathname !== '/' || parsed.search || parsed.hash || parsed.username || parsed.password) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

// No proxy do Next 16 o header Location precisa ser URL absoluta (Location relativo dispara ERR_INVALID_URL no runtime),
// mas `request.url` traz a origem interna do contêiner (ex.: http://localhost:3000). Por isso ignoramos
// `X-Forwarded-Host` e só aceitamos origens presentes na lista confiável do ambiente, com fallback seguro para a origem
// pública configurada ou `request.url`.
function getPublicOrigin(request: NextRequest): string {
  const requestUrl = new URL(request.url);
  const trustedOrigins = getTrustedOrigins();
  const candidate = getCandidateOrigin(request, requestUrl);

  if (candidate && trustedOrigins.has(candidate)) {
    return candidate;
  }

  return getConfiguredDefaultOrigin() ?? requestUrl.origin;
}

function createRedirect(request: NextRequest, destination: string) {
  return NextResponse.redirect(new URL(destination, getPublicOrigin(request)));
}

function createLoginRedirect(request: NextRequest, path: string, search: string, secure: boolean, clearSession: boolean) {
  const params = new URLSearchParams({ returnTo: `${path}${search}` });

  const response = createRedirect(request, `${LOGIN}?${params.toString()}`);
  if (clearSession) clearSessionCookies(response.cookies, secure);
  return response;
}

async function handlePublicPath(
  request: NextRequest,
  path: string,
  token: string | undefined,
  secure: boolean
): Promise<NextResponse> {
  const isLanding = path === '/' || path === '/landing';
  const isEntryPage = isLanding || path === LOGIN;
  if (!token || !isEntryPage) return NextResponse.next();

  const validation = await validateToken(token);
  if (validation.status === 'valid') {
    const destination = sanitizeReturnTo(request.nextUrl.searchParams.get('returnTo')) ?? HOME;
    const response = createRedirect(request, destination);
    if (isLanding) response.cookies.set(WELCOME_COOKIE, '1', welcomeCookieOptions(secure));
    return response;
  }
  if (validation.status === 'invalid') {
    const response = NextResponse.next();
    clearSessionCookies(response.cookies, secure);
    return response;
  }
  return NextResponse.next();
}

async function handleProtectedPath(
  request: NextRequest,
  path: string,
  search: string,
  token: string | undefined,
  secure: boolean
): Promise<NextResponse> {
  if (!token) return createLoginRedirect(request, path, search, secure, false);

  const validation = await validateToken(token);
  if (validation.status === 'invalid') return createLoginRedirect(request, path, search, secure, true);

  return NextResponse.next();
}

export async function proxy(request: NextRequest) {
  if (isMockingEnabled()) return NextResponse.next();

  const { pathname, search, searchParams } = request.nextUrl;
  const path = normalizePath(pathname);
  const secure = isSecureRequest(request.url, request.headers);
  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  if (path === '/' && (searchParams.has('code') || searchParams.has('error'))) {
    return createRedirect(request, `${OAUTH_CALLBACK}${search}`);
  }

  if (isPublicPath(path)) {
    return handlePublicPath(request, path, token, secure);
  }

  // não é página: deixa o Next responder com o 404, sem mandar quem não está logado para o login
  if (!isProtectedPath(path)) return NextResponse.next();

  return handleProtectedPath(request, path, search, token, secure);
}

export const config = {
  // Não exclui caminhos com ponto: a URL do produto leva o nome dele ('MSG 2.0'). Um arquivo de `public/` fora das
  // pastas abaixo passa pelo proxy, mas como não é página ele só o deixa seguir.
  matcher: ['/((?!_next|bff|images|locales|favicon\\.ico|mockServiceWorker\\.js).*)']
};
