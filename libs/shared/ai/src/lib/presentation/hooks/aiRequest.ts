import type { AiMessage } from '../../domain/entities/ai-message';

// Convierte una respuesta HTTP con error en excepción para que la mutación falle.
async function parseMessage(response: Response): Promise<AiMessage> {
  if (!response.ok) {
    throw new Error(`Error ${response.status} al enviar al asistente`);
  }
  return (await response.json()) as AiMessage;
}

export async function postJson(url: string, body: unknown): Promise<AiMessage> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseMessage(response);
}

export async function postForm(
  url: string,
  form: FormData,
): Promise<AiMessage> {
  // No se fija Content-Type: el navegador añade el boundary de multipart.
  const response = await fetch(url, { method: 'POST', body: form });
  return parseMessage(response);
}
