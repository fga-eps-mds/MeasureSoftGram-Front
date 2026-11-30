import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import I18nProvider from '../../../i18n/I18nProvider';
import i18n from '../../../i18n/i18n';
import LanguageSelector from '../LanguageSelector';

jest.mock('react-i18next', () => jest.requireActual('react-i18next'));

const renderSelector = async () => {
  render(
    <I18nProvider>
      <LanguageSelector />
    </I18nProvider>
  );
  await act(async () => {});
};

describe('LanguageSelector', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    document.cookie = 'locale_lang=; Path=/; Max-Age=0';
    await act(() => i18n.changeLanguage('en'));
  });

  it('mostra a bandeira do idioma atual e abre a lista com os dois idiomas', async () => {
    await renderSelector();

    const button = screen.getByRole('button', { name: 'Change language' });
    expect(screen.getByAltText('English')).toBeInTheDocument();

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'English' })).toHaveClass('Mui-selected');
    expect(screen.getByRole('menuitem', { name: 'Português' })).toBeInTheDocument();
  });

  it('troca o idioma do site e guarda a escolha para as próximas páginas', async () => {
    await renderSelector();

    fireEvent.click(screen.getByRole('button', { name: 'Change language' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('menuitem', { name: 'Português' }));
    });

    expect(i18n.language).toBe('pt');
    expect(window.localStorage.getItem('locale_lang')).toBe('pt');
    expect(document.cookie).toContain('locale_lang=pt');
    expect(screen.getByRole('button', { name: 'Alterar idioma' })).toBeInTheDocument();
    expect(screen.getByAltText('Português')).toBeInTheDocument();
  });

  it('não troca nada ao escolher o idioma que já está em uso', async () => {
    await renderSelector();
    const changeLanguage = jest.spyOn(i18n, 'changeLanguage');

    fireEvent.click(screen.getByRole('button', { name: 'Change language' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'English' }));

    expect(changeLanguage).not.toHaveBeenCalled();
    changeLanguage.mockRestore();
  });
});
