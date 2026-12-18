import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AiSidePanel } from './AiSidePanel';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';

function renderPanel(ui: ReactElement) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

function panel() {
  return document.querySelector('aside') as HTMLElement;
}

function height() {
  return parseFloat(panel().style.height);
}

// Dispara un evento de puntero con posición vertical concreta.
function pointer(target: EventTarget, type: string, clientY: number) {
  fireEvent(target, new MouseEvent(type, { clientY, bubbles: true }));
}

describe('AiSidePanel', () => {
  it('muestra el título y el aspa cuando está abierto', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);

    expect(screen.getByText('Asistente')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Cerrar asistente' }),
    ).toBeTruthy();
    expect(screen.getByPlaceholderText('Escribe un mensaje...')).toBeTruthy();
  });

  it('no se renderiza cuando está cerrado', () => {
    renderPanel(<AiSidePanel open={false} onClose={vi.fn()} />);

    expect(screen.queryByText('Asistente')).toBeNull();
    expect(document.querySelector('aside')).toBeNull();
  });

  it('el aspa llama a onClose', () => {
    const onClose = vi.fn();
    renderPanel(<AiSidePanel open onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar asistente' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('empieza con el 25% del alto de la ventana', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);

    expect(height()).toBe(Math.round(window.innerHeight * 0.25));
  });

  it('arrastrar hacia arriba amplía el panel', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);
    const start = height();
    const bar = screen.getByRole('separator', {
      name: 'Redimensionar asistente',
    });

    pointer(bar, 'pointerdown', 500);
    pointer(window, 'pointermove', 450);
    pointer(window, 'pointerup', 450);

    expect(height()).toBe(start + 50);
  });

  it('arrastrar hacia abajo no baja de 120 px', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);
    const bar = screen.getByRole('separator', {
      name: 'Redimensionar asistente',
    });

    pointer(bar, 'pointerdown', 100);
    pointer(window, 'pointermove', 5000);
    pointer(window, 'pointerup', 5000);

    expect(height()).toBe(120);
  });

  it('arrastrar hacia arriba no supera el 80% de la ventana', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);
    const bar = screen.getByRole('separator', {
      name: 'Redimensionar asistente',
    });

    pointer(bar, 'pointerdown', 5000);
    pointer(window, 'pointermove', -5000);
    pointer(window, 'pointerup', -5000);

    expect(height()).toBeLessThanOrEqual(window.innerHeight * 0.8);
  });

  it('mover el puntero sin pulsar no redimensiona', () => {
    renderPanel(<AiSidePanel open onClose={vi.fn()} />);
    const start = height();

    pointer(window, 'pointermove', 0);

    expect(height()).toBe(start);
  });
});
