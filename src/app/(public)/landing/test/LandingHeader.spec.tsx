import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LandingHeader } from '../components/LandingHeader';
import { APP_ENTRY_ROUTE } from '../constants';

const mockPush = jest.fn();

jest.mock('@hooks/useRouter', () => ({
  useNavigation: () => ({
    push: mockPush,
    pathname: '/',
    query: {},
    asPath: '/',
  }),
}));

describe('LandingHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mostra o seletor de idioma com a bandeira do idioma atual', () => {
    render(<LandingHeader />);

    expect(screen.getByRole('button', { name: 'Alterar idioma' })).toBeInTheDocument();
    expect(screen.getByAltText('Português')).toBeInTheDocument();
  });

  it('renderiza os dois botoes de entrada (mobile e desktop)', () => {
    render(<LandingHeader />);

    const enterButtons = screen.getAllByRole('button', { name: 'Entrar' });
    expect(enterButtons).toHaveLength(2);
  });

  it('cada botao de entrada navega para a rota interna de acesso', () => {
    render(<LandingHeader />);

    const enterButtons = screen.getAllByRole('button', { name: 'Entrar' });
    enterButtons.forEach((button) => {
      fireEvent.click(button);
    });

    expect(mockPush).toHaveBeenCalledTimes(enterButtons.length);
    expect(mockPush).toHaveBeenCalledWith(APP_ENTRY_ROUTE);
  });
});
