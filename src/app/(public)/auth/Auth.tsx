'use client';

import React, { useEffect, useState } from 'react';
import { Button, Box, Typography, CircularProgress } from '@mui/material';
import { GitHub } from '@mui/icons-material';
import { FaGitlab } from 'react-icons/fa';
import { getLoginOrigin } from '@services/Auth';
import { AuthLayout } from '@layouts/auth';
import AcademicNotice from '@components/AcademicNotice';
import Image from 'next/image';
import logoImage from '@public/images/svg/logo.svg';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '@components/LanguageSelector';
import { DEFAULT_LANGUAGE, toSupportedLanguage } from '../../../shared/i18n/config';

const PRIMARY_MAIN = 'primary.main';

type OAuthProvider = 'github' | 'gitlab';

const Auth: React.FC = () => {
  const { t, i18n } = useTranslation('auth');
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);

  // O botão Voltar do navegador restaura esta página do cache (bfcache) com os botões ainda desabilitados.
  useEffect(() => {
    const enableButtons = () => setLoadingProvider(null);
    window.addEventListener('pageshow', enableButtons);
    return () => window.removeEventListener('pageshow', enableButtons);
  }, []);

  // O provedor sempre volta para a origem do callback, e o cookie do state só vale na origem que o gravou.
  const startOAuthLogin = (provider: OAuthProvider) => {
    setLoadingProvider(provider);

    const returnTo = new URLSearchParams(window.location.search).get('returnTo');
    const params = new URLSearchParams();
    if (returnTo) params.set('returnTo', returnTo);
    params.set('lang', toSupportedLanguage(i18n.language) ?? DEFAULT_LANGUAGE);
    const query = `?${params.toString()}`;
    const loginOrigin = getLoginOrigin();
    const origin = loginOrigin && loginOrigin !== window.location.origin ? loginOrigin : '';

    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- /auth/oauth é um Route Handler que redireciona ao provedor, não uma página: precisa de navegação completa
    window.location.assign(`${origin}/auth/oauth/${provider}${query}`);
  };

  return (
    <AuthLayout>
      <Box display="flex" justifyContent="flex-end" marginTop="-1rem" marginRight="-1rem">
        <LanguageSelector />
      </Box>
      <Box display="flex" flexDirection="column" alignItems="center" gap="1.5rem">
        <Box sx={{ width: '60px', height: '60px', marginBottom: '0.5rem' }}>
          <Image src={logoImage} alt="Logo Measure" style={{ width: '100%', height: 'auto' }} />
        </Box>

        <Box textAlign="center" marginBottom="0.5rem">
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            MeasureSoftGram
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('login.tagline')}
          </Typography>
        </Box>

        <AcademicNotice variant="card" />

        <Button
          fullWidth
          variant="outlined"
          size="large"
          startIcon={
            loadingProvider === 'github' ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <GitHub />
            )
          }
          disabled={loadingProvider !== null}
          onClick={() => startOAuthLogin('github')}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            color: PRIMARY_MAIN,
            borderColor: PRIMARY_MAIN,
            backgroundColor: '#fff',
            borderWidth: '1px',
            '&:hover': {
              backgroundColor: 'rgba(43, 77, 111, 0.08)',
              borderColor: PRIMARY_MAIN,
              borderWidth: '1px'
            }
          }}
        >
          {loadingProvider === 'github' ? t('login.validating') : t('login.github')}
        </Button>

        <Button
          fullWidth
          variant="outlined"
          size="large"
          startIcon={
            loadingProvider === 'gitlab' ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <FaGitlab size={22} color="#fc6d26" />
            )
          }
          disabled={loadingProvider !== null}
          onClick={() => startOAuthLogin('gitlab')}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            color: '#fc6d26',
            borderColor: '#fc6d26',
            backgroundColor: '#fff',
            borderWidth: '1px',
            '&:hover': {
              backgroundColor: 'rgba(252, 109, 38, 0.08)',
              borderColor: '#fc6d26',
              borderWidth: '1px',
            },
          }}
        >
          {loadingProvider === 'gitlab' ? t('login.validating') : t('login.gitlab')}
        </Button>
      </Box>
    </AuthLayout>
  );
};


export default Auth;
