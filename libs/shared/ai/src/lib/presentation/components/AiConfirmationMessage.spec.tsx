import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AiConfirmationMessage } from './AiConfirmationMessage';

const barbara = {
  kind: 'create_teacher' as const,
  firstName: 'Barbara',
  lastName: 'Sanchez',
  email: '',
};

describe('AiConfirmationMessage', () => {
  it('muestra el profesor, "Sin email" y los dos botones', () => {
    render(
      <AiConfirmationMessage
        actions={[barbara]}
        onAccept={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByText(/Barbara Sanchez/)).toBeTruthy();
    expect(screen.getByText(/Sin email/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy();
  });

  it('llama a onAccept y onCancel', () => {
    const onAccept = vi.fn();
    const onCancel = vi.fn();
    render(
      <AiConfirmationMessage
        actions={[barbara]}
        onAccept={onAccept}
        onCancel={onCancel}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onAccept).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('deshabilita los botones cuando está resuelto', () => {
    render(
      <AiConfirmationMessage
        actions={[barbara]}
        resolved
        onAccept={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(
      (screen.getByRole('button', { name: 'Aceptar' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: 'Cancelar' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
