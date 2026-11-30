import { formatDate, formatDateTime } from '../formatDate';

describe('formatDate and formatDateTime coverage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.cookie = 'locale_lang=; Path=/; Max-Age=0';
  });

  it('formata data em inglês quando locale_lang é en', () => {
    window.localStorage.setItem('locale_lang', 'en');
    const formatted = formatDate('2026-05-10T12:00:00Z', 'long');
    expect(formatted).toBe('May 10, 2026');
  });

  it('retorna "-" quando formatDate recebe uma data inválida', () => {
    expect(formatDate('data-invalida')).toBe('-');
  });

  it('formata data e hora com formatDateTime nos idiomas suportados', () => {
    const isoDate = '2026-05-10T15:30:00Z';

    const defaultFormatted = formatDateTime(isoDate);
    expect(defaultFormatted).toBe('05/10/2026, às 12:30');

    window.localStorage.setItem('locale_lang', 'pt');
    const ptFormatted = formatDateTime(isoDate, 'numeric');
    expect(ptFormatted).toBe('10/05/2026, às 12:30');

    window.localStorage.setItem('locale_lang', 'en');
    // fixa o comportamento atual, que tem bug: o formatDateTime ignora o formato pedido e usa "às" mesmo em inglês.
    // Quando o bug for corrigido, esta asserção muda (ver a revisão do PR #166).
    const enFormatted = formatDateTime(new Date(isoDate), 'long');
    expect(enFormatted).toBe('05/10/2026, às 12:30');
  });

  it('retorna "-" quando formatDateTime recebe uma data inválida', () => {
    expect(formatDateTime('data-invalida')).toBe('-');
  });
});
