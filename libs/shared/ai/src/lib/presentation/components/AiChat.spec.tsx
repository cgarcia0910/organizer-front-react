import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AiChat } from './AiChat';

function input() {
  return screen.getByPlaceholderText(
    'Escribe un mensaje...',
  ) as HTMLTextAreaElement;
}

function send() {
  fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
}

describe('AiChat', () => {
  it('enviar un mensaje lo muestra como globo y vacía el campo', () => {
    render(<AiChat />);

    fireEvent.change(input(), { target: { value: 'Hola' } });
    send();

    expect(screen.getByText('Hola')).toBeTruthy();
    expect(input().value).toBe('');
  });

  it('Enter envía el mensaje', () => {
    render(<AiChat />);

    fireEvent.change(input(), { target: { value: 'Desde Enter' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(screen.getByText('Desde Enter')).toBeTruthy();
  });

  it('no envía mensajes vacíos ni solo espacios', () => {
    render(<AiChat />);

    fireEvent.change(input(), { target: { value: '   ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(screen.queryByText('   ')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Enviar mensaje' }),
    ).toHaveProperty('disabled', true);
  });

  it('los adjuntos desaparecen tras enviar', () => {
    render(<AiChat />);

    const file = new File(['x'], 'notas.txt', { type: 'text/plain' });
    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [file] } });
    expect(screen.getByText('notas.txt')).toBeTruthy();

    fireEvent.change(input(), { target: { value: 'Con adjunto' } });
    send();

    expect(screen.queryByText('notas.txt')).toBeNull();
    expect(screen.getByText('Con adjunto')).toBeTruthy();
  });
});
