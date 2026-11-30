'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { DEFAULT_LANGUAGE, toSupportedLanguage } from '../../i18n/config';

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'pt', name: 'Português' }
] as const;

const flagSrc = (code: string) => `/images/png/${code}.png`;

const LanguageSelector: React.FC = () => {
  const { t, i18n } = useTranslation('translation');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = toSupportedLanguage(i18n.language) ?? DEFAULT_LANGUAGE;
  const currentLanguage = LANGUAGES.find((language) => language.code === current) ?? LANGUAGES[0];

  const select = (code: string) => {
    setAnchor(null);
    if (code !== current) void i18n.changeLanguage(code);
  };

  return (
    <>
      <Button
        type="button"
        data-id="language-selector"
        aria-label={t('language-select')}
        aria-haspopup="menu"
        aria-expanded={anchor ? 'true' : 'false'}
        aria-controls={anchor ? 'language-menu' : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        endIcon={<ExpandMore />}
        sx={{
          minWidth: 0,
          flexShrink: 0,
          px: 1,
          color: '#4a4a4a',
          textTransform: 'none',
          '& .MuiButton-endIcon': { ml: 0.25 }
        }}
      >
        <Image src={flagSrc(currentLanguage.code)} alt={currentLanguage.name} width={26} height={26} />
      </Button>
      <Menu
        id="language-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {LANGUAGES.map((language) => (
          <MenuItem
            key={language.code}
            data-id={`${language.code}-option`}
            lang={language.code}
            selected={language.code === current}
            onClick={() => select(language.code)}
          >
            <ListItemIcon>
              <Image src={flagSrc(language.code)} alt="" width={24} height={24} />
            </ListItemIcon>
            <ListItemText>{language.name}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default LanguageSelector;
