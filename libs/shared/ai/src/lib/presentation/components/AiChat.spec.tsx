import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiChat } from './AiChat';

function renderChat() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(<AiChat />, { wrapper });
}

function stubServer(status: number, body: unknown = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(JSON.stringify(body), {
          status,
          headers: { 'Content-Type': 'application/json' },
        }),
    ),
  );
}

function input() {
  return screen.getByPlaceholderText(
    'Escribe un mensaje...',
  ) as HTMLTextAreaElement;
}

function send() {
  fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
}

afterEach(() => vi.unstubAllGlobals());

describe('AiChat', () => {
  it('el globo del usuario aparece al instante y el campo se vacía al responder', async () => {
    stubServer(200, {
      thread_id: 't1',
      status: 'completed',
      message: 'Respuesta',
      pending_action: null,
    });
    renderChat();

    fireEvent.change(input(), { target: { value: 'Hola' } });
    send();

    expect(screen.getByText('Hola', { selector: 'div' })).toBeTruthy();
    await waitFor(() => expect(input().value).toBe(''));
  });

  it('hace POST a /ai/chat con el texto', async () => {
    stubServer(200, {
      thread_id: 't1',
      status: 'completed',
      message: 'Respuesta',
      pending_action: null,
    });
    renderChat();

    fireEvent.change(input(), { target: { value: 'Desde Enter' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    await waitFor(() =>
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        '/ai/chat',
        expect.objectContaining({ method: 'POST' }),
      ),
    );
  });

  it('la respuesta del servidor aparece en la lista', async () => {
    stubServer(200, {
      thread_id: 't1',
      status: 'completed',
      message: 'Respuesta del agente',
      pending_action: null,
    });
    renderChat();

    fireEvent.change(input(), { target: { value: 'Hola' } });
    send();

    expect(await screen.findByText('Respuesta del agente')).toBeTruthy();
  });

  it('no envía mensajes vacíos ni solo espacios', () => {
    stubServer(200);
    renderChat();

    fireEvent.change(input(), { target: { value: '   ' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Enviar mensaje' }),
    ).toHaveProperty('disabled', true);
  });

  it('un error al enviar marca el globo, muestra aviso y conserva el texto', async () => {
    stubServer(500);
    renderChat();

    fireEvent.change(input(), { target: { value: 'Hola' } });
    send();

    expect(await screen.findByText('No se pudo enviar')).toBeTruthy();
    expect(await screen.findByText(/Error 500/)).toBeTruthy();
    expect(input().value).toBe('Hola');
  });

  it('subir un fichero llama a /ai/chat/upload y el chip pasa a subido', async () => {
    stubServer(200, {
      thread_id: 't1',
      status: 'completed',
      message: 'Recibido',
      pending_action: null,
    });
    renderChat();

    const file = new File(['x'], 'notas.txt', { type: 'text/plain' });
    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText(/notas\.txt · /)).toBeTruthy();
    expect(await screen.findByText('notas.txt · subido')).toBeTruthy();
    expect(vi.mocked(fetch)).toHaveBeenCalledWith(
      '/ai/chat/upload',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('un error al subir marca el chip y muestra aviso', async () => {
    stubServer(500);
    renderChat();

    const file = new File(['x'], 'malo.txt', { type: 'text/plain' });
    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(await screen.findByText('malo.txt · error')).toBeTruthy();
    expect(await screen.findByText(/Error 500/)).toBeTruthy();
  });
});

describe('AiChat con hilo', () => {
  it('el segundo envío incluye el threadId recibido en la primera respuesta', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            thread_id: 't1',
            status: 'completed',
            message: 'Hola, ¿en qué puedo ayudarte?',
            pending_action: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderChat();

    fireEvent.change(input(), { target: { value: 'Primero' } });
    send();
    await screen.findByText('Hola, ¿en qué puedo ayudarte?');

    fireEvent.change(input(), { target: { value: 'Segundo' } });
    send();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    const [, init] = fetchMock.mock.calls[1] as unknown as [
      string,
      RequestInit,
    ];
    expect(JSON.parse(init.body as string)).toEqual({
      threadId: 't1',
      message: 'Segundo',
    });
  });

  it('el primer envío no incluye threadId', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            thread_id: 't1',
            status: 'completed',
            message: 'OK',
            pending_action: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderChat();

    fireEvent.change(input(), { target: { value: 'Hola' } });
    send();
    await screen.findByText('OK');

    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(JSON.parse(init.body as string)).toEqual({ message: 'Hola' });
  });
});

describe('AiChat confirmación', () => {
  it('muestra la confirmación, envía "si" al aceptar y deshabilita los botones', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            thread_id: 't1',
            status: 'awaiting_confirmation',
            message: null,
            pending_action: {
              acciones: [
                {
                  herramienta: 'create_teachers',
                  datos: {
                    firstName: 'Barbara',
                    lastName: 'Sanchez',
                    email: '',
                  },
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ approved: true, thread_id: 't1' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);
    renderChat();

    fireEvent.change(input(), { target: { value: 'Crea a Barbara' } });
    send();

    const accept = await screen.findByRole('button', { name: 'Aceptar' });
    expect(screen.getByText(/Barbara Sanchez/)).toBeTruthy();
    fireEvent.click(accept);

    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Aceptar' }) as HTMLButtonElement)
          .disabled,
      ).toBe(true),
    );
    const [url, init] = fetchMock.mock.calls[1] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/ai/chat/confirm');
    expect(JSON.parse(init.body as string)).toEqual({
      approved: true,
      thread_id: 't1',
    });
  });
});
