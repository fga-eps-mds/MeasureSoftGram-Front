import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { Locator, Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { PRODUCT_PATH } from './fixtures/common';
import { comTelas } from './fixtures/termos';
import { collectUiText, Language, seedLanguage } from './support/terms';

type Tela = { nome: string; rota: string; marca: (page: Page) => Locator };

const TELAS: Tela[] = [
  { nome: 'Organizações', rota: '/organizations/', marca: (page) => page.getByTestId('organization-title') },
  {
    nome: 'Produtos',
    rota: '/products/',
    marca: (page) => page.getByRole('heading', { name: 'fga-eps-mds/2026.1-MeasureSoftGram-Front' })
  },
  { nome: 'Repositórios', rota: `${PRODUCT_PATH}/repositories/`, marca: (page) => page.getByTestId('repository-row') },
  { nome: 'Releases', rota: `${PRODUCT_PATH}/releases/`, marca: (page) => page.getByTestId('inicio-release') }
];

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');

type Catalog = Map<string, string>;

function flatten(value: unknown, prefix: string, out: Catalog) {
  if (typeof value === 'string') out.set(prefix, value);
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key, out));
}

function loadCatalog(language: Language): Catalog {
  const catalog: Catalog = new Map();
  readdirSync(path.join(LOCALES_DIR, language))
    .filter((file) => file.endsWith('.json'))
    .forEach((file) => {
      const namespace = file.replace(/\.json$/, '');
      flatten(JSON.parse(readFileSync(path.join(LOCALES_DIR, language, file), 'utf8')), `${namespace}:`, catalog);
    });
  return catalog;
}

const CATALOGS: Record<Language, Catalog> = { en: loadCatalog('en'), pt: loadCatalog('pt') };

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();

function onlyIn(language: Language): Set<string> {
  const other: Language = language === 'en' ? 'pt' : 'en';
  const otherValues = new Set([...CATALOGS[other].values()].map(normalize));
  return new Set(
    [...CATALOGS[language].entries()]
      .filter(([key, value]) => normalize(value) !== normalize(CATALOGS[other].get(key) ?? ''))
      .map(([, value]) => normalize(value))
      .filter((value) => value.length > 3 && !value.includes('{{') && !otherValues.has(value))
  );
}

const ONLY: Record<Language, Set<string>> = { en: onlyIn('en'), pt: onlyIn('pt') };

const RAW_KEYS = new Set(
  [...CATALOGS.en.keys()].flatMap((key) => {
    const [namespace, name] = key.split(':');
    return [key, `${namespace}.${name}`, name].filter((candidate) => /[.:_-]/.test(candidate));
  })
);

async function uiLines(page: Page) {
  return (await collectUiText(page)).map(normalize).filter(Boolean);
}

async function expectIn(page: Page, language: Language) {
  const other: Language = language === 'en' ? 'pt' : 'en';
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect
    .poll(async () => (await uiLines(page)).filter((line) => ONLY[other].has(line)), {
      message: `textos em ${other} na tela em ${language}`
    })
    .toEqual([]);
  expect((await uiLines(page)).some((line) => ONLY[language].has(line)), `nenhum texto em ${language}`).toBe(true);
}

async function expectNoRawKeys(page: Page) {
  await expect
    .poll(async () => (await uiLines(page)).filter((line) => RAW_KEYS.has(line)), { message: 'chaves sem tradução' })
    .toEqual([]);
}

async function abrirTela(page: Page, tela: Tela) {
  await page.goto(tela.rota);
  await expect(page).toHaveURL(tela.rota);
  await expect(tela.marca(page).first()).toBeVisible();
}

async function escolherNoMenu(page: Page, language: Language) {
  await page.locator(`[data-id="${language}-button"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', language);
}

const ESCOLHA: Record<Language, { de: Language; nome: string }> = {
  en: { de: 'pt', nome: 'inglês' },
  pt: { de: 'en', nome: 'português' }
};

(['en', 'pt'] as const).forEach((language, index) => {
  test.describe(`@US37.01-CA${index + 1} Dashboard em ${ESCOLHA[language].nome}`, () => {
    test.use({ scenario: comTelas });

    test.beforeEach(async ({ page }) => {
      await seedLanguage(page, ESCOLHA[language].de);
      await abrirTela(page, TELAS[0]);
      await escolherNoMenu(page, language);
    });

    TELAS.forEach((tela) => {
      test(`${tela.nome} em ${ESCOLHA[language].nome}, sem trechos do outro idioma`, async ({ page }) => {
        await abrirTela(page, tela);
        await expectIn(page, language);
      });
    });

    test(`a troca vale sem recarregar a tela`, async ({ page }) => {
      await expectIn(page, language);
    });
  });
});

test.describe('@US37.01-CA2 O idioma escolhido na home vale no login', () => {
  test.use({ session: false });

  test('português escolhido no seletor da home continua no login', async ({ page, context }) => {
    await seedLanguage(page, 'en');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('[data-id="language-selector"]').first().click();
    await page.locator('[data-id="pt-option"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt');

    const cookies = await context.cookies();
    expect(cookies.find((cookie) => cookie.name === 'locale_lang')?.value).toBe('pt');

    await page.goto('/auth/');
    await expectIn(page, 'pt');
  });
});

test.describe('@US37.01-CA5 Nenhuma tela mostra chave crua ou texto vazio', () => {
  test.use({ scenario: comTelas });

  (['en', 'pt'] as const).forEach((language) => {
    test.describe(language, () => {
      test.beforeEach(async ({ page }) => seedLanguage(page, language));

      TELAS.forEach((tela) => {
        test(`${tela.nome}`, async ({ page }) => {
          await abrirTela(page, tela);
          await expectNoRawKeys(page);
        });
      });
    });
  });
});
