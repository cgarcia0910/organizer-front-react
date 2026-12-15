import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@react-front/login-feature';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './app';

function LocationProbe() {
  const { pathname } = useLocation();
  return <div data-testid="pathname">{pathname}</div>;
}

function renderApp(route: string) {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>
          <App />
        </AuthProvider>
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('sidebar links in the full app', () => {
  beforeEach(() => {
    localStorage.clear();
    // AuthProvider consulta whoami para saber si hay sesión; devolvemos un usuario.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            email: 'a@b.c',
            roles: ['CATALOG_ADMIN'],
            tenant: { id: '1', name: 'T' },
            items: [],
            total: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
  });

  it('clicking Profesores changes the URL', async () => {
    renderApp('/academic-offer/courses');

    const links = await screen.findAllByText('Profesores');
    fireEvent.click(links[0]);

    await waitFor(() =>
      expect(screen.getByTestId('pathname').textContent).toBe('/academic-offer/teachers'),
    );
    // La página de profesores debe renderizarse en el área principal.
    expect(await screen.findByRole('button', { name: /Nuevo profesor/ })).toBeTruthy();
  });
});
