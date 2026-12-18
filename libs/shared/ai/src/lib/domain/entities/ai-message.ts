// Acción pendiente de confirmación que muestra el chat.
export type ConfirmationAction =
  | {
      kind: 'create_teacher';
      firstName: string;
      lastName: string;
      email: string;
    }
  | { kind: 'other'; tool: string };

export type AiMessage = {
  id: string;
  role: 'user' | 'agent';
  text: string;
  // Marca un mensaje del usuario cuyo envío al servidor ha fallado.
  failed?: boolean;
  // Presente solo en mensajes de confirmación pendiente.
  confirmation?: {
    actions: ConfirmationAction[];
    resolved?: boolean;
  };
};
