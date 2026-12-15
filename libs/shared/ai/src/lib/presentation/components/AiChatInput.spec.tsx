import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AiChatInput } from './AiChatInput';

function renderInput(
  overrides: Partial<Parameters<typeof AiChatInput>[0]> = {},
) {
  const props = {
    value: '',
    onChange: vi.fn(),
    onSend: vi.fn(),
    attachments: [],
    onAddFiles: vi.fn(),
    onRemoveAttachment: vi.fn(),
    ...overrides,
  };
  render(<AiChatInput {...props} />);
  return props;
}

describe('AiChatInput', () => {
  it('el botón de enviar está desactivado con el campo vacío', () => {
    renderInput({ value: '' });

    expect(
      screen.getByRole('button', { name: 'Enviar mensaje' }),
    ).toHaveProperty('disabled', true);
  });

  it('el botón de enviar está activo con texto', () => {
    renderInput({ value: 'Hola' });

    expect(
      screen.getByRole('button', { name: 'Enviar mensaje' }),
    ).toHaveProperty('disabled', false);
  });

  it('Enter llama a onSend', () => {
    const { onSend } = renderInput({ value: 'Hola' });

    fireEvent.keyDown(screen.getByPlaceholderText('Escribe un mensaje...'), {
      key: 'Enter',
    });

    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('Shift+Enter no envía', () => {
    const { onSend } = renderInput({ value: 'Hola' });

    fireEvent.keyDown(screen.getByPlaceholderText('Escribe un mensaje...'), {
      key: 'Enter',
      shiftKey: true,
    });

    expect(onSend).not.toHaveBeenCalled();
  });

  it('elegir un fichero llama a onAddFiles', () => {
    const { onAddFiles } = renderInput();
    const file = new File(['x'], 'datos.csv', { type: 'text/csv' });
    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(onAddFiles).toHaveBeenCalledWith([file]);
  });

  it('muestra un chip por adjunto y permite quitarlo', () => {
    const { onRemoveAttachment } = renderInput({
      attachments: [{ id: 'a1', name: 'datos.csv', status: 'done' }],
    });

    expect(screen.getByText('datos.csv · subido')).toBeTruthy();

    // El borrado del chip de MUI es el icono con la clase MuiChip-deleteIcon.
    const chip = screen
      .getByText('datos.csv · subido')
      .closest('.MuiChip-root') as HTMLElement;
    fireEvent.click(chip.querySelector('.MuiChip-deleteIcon') as Element);

    expect(onRemoveAttachment).toHaveBeenCalledWith('a1');
  });
});
