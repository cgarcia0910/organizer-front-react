export type AiMessage = {
  id: string;
  role: 'user' | 'agent';
  text: string;
  // Marca un mensaje del usuario cuyo envío al servidor ha fallado.
  failed?: boolean;
};
