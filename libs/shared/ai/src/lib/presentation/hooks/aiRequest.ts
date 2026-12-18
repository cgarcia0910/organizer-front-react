// Convierte una respuesta HTTP con error en excepción para que la mutación falle
// y mapea el cuerpo del backend al modelo que usa la aplicación.
async function parseReply<TDto, TReply>(
  response: Response,
  map: (dto: TDto) => TReply,
): Promise<TReply> {
  if (!response.ok) {
    throw new Error(`Error ${response.status} al enviar al asistente`);
  }
  return map((await response.json()) as TDto);
}

export async function postJson<TDto, TReply>(
  url: string,
  body: unknown,
  map: (dto: TDto) => TReply,
): Promise<TReply> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseReply(response, map);
}

export async function postForm<TDto, TReply>(
  url: string,
  form: FormData,
  map: (dto: TDto) => TReply,
): Promise<TReply> {
  // No se fija Content-Type: el navegador añade el boundary de multipart.
  const response = await fetch(url, { method: 'POST', body: form });
  return parseReply(response, map);
}
