import { saveLanguage, savedLanguage } from '../savedLanguage';

const clearLanguageCookie = () => {
  document.cookie = 'locale_lang=; Path=/; Max-Age=0';
};

describe('savedLanguage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearLanguageCookie();
  });

  afterAll(clearLanguageCookie);

  it('usa inglês quando nada foi salvo', () => {
    expect(savedLanguage()).toBe('en');
  });

  it('lê o idioma do localStorage', () => {
    window.localStorage.setItem('locale_lang', 'pt');

    expect(savedLanguage()).toBe('pt');
  });

  it('prefere o cookie, gravado no início do login, ao localStorage da origem do callback', () => {
    window.localStorage.setItem('locale_lang', 'pt');
    document.cookie = 'locale_lang=en; Path=/';

    expect(savedLanguage()).toBe('en');
  });

  it('ignora idioma não suportado e reduz variantes regionais ao idioma base', () => {
    document.cookie = 'locale_lang=fr; Path=/';
    window.localStorage.setItem('locale_lang', 'pt-BR');

    expect(savedLanguage()).toBe('pt');
  });

  it('grava o idioma no cookie, no localStorage e no lang do html', () => {
    saveLanguage('pt');

    expect(window.localStorage.getItem('locale_lang')).toBe('pt');
    expect(document.cookie).toContain('locale_lang=pt');
    expect(document.documentElement.lang).toBe('pt');
  });

  it('não grava idioma não suportado', () => {
    saveLanguage('fr');

    expect(window.localStorage.getItem('locale_lang')).toBeNull();
    expect(document.cookie).not.toContain('locale_lang=');
  });
});
