import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AiAgentMessage } from './AiAgentMessage';
import { AiUserMessage } from './AiUserMessage';

describe('AiUserMessage', () => {
  it('muestra el texto del usuario', () => {
    render(<AiUserMessage text="Mensaje del usuario" />);

    expect(screen.getByText('Mensaje del usuario')).toBeTruthy();
  });
});

describe('AiAgentMessage', () => {
  it('muestra el texto del agente', () => {
    render(<AiAgentMessage text="Respuesta del agente" />);

    expect(screen.getByText('Respuesta del agente')).toBeTruthy();
  });
});
