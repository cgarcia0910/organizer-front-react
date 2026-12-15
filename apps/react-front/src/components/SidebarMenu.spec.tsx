import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { SidebarMenu } from './SidebarMenu';

function LocationProbe() {
  const { pathname } = useLocation();
  return <div data-testid="pathname">{pathname}</div>;
}

function renderMenu(
  route: string,
  setMobileOpen = vi.fn(),
  onOpenAi = vi.fn(),
) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <SidebarMenu
                mobileOpen={false}
                setMobileOpen={setMobileOpen}
                onOpenAi={onOpenAi}
              />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
  return { setMobileOpen };
}

// El cajón móvil usa keepMounted, así que cada texto aparece dos veces.
function item(label: string) {
  return screen.getAllByText(label)[0].closest('.MuiListItemButton-root') as HTMLElement;
}

describe('SidebarMenu', () => {
  it('navega a /academic-offer/teachers al seleccionar Profesores', () => {
    const { setMobileOpen } = renderMenu('/academic-offer/courses');

    fireEvent.click(item('Profesores'));

    expect(screen.getByTestId('pathname').textContent).toBe('/academic-offer/teachers');
    expect(item('Profesores').classList.contains('Mui-selected')).toBe(true);
    expect(item('Cursos').classList.contains('Mui-selected')).toBe(false);
    expect(setMobileOpen).toHaveBeenCalledWith(false);
  });

  it('navega a /academic-offer/courses al seleccionar Cursos', () => {
    renderMenu('/academic-offer/teachers');

    fireEvent.click(item('Cursos'));

    expect(screen.getByTestId('pathname').textContent).toBe('/academic-offer/courses');
    expect(item('Cursos').classList.contains('Mui-selected')).toBe(true);
  });

  it('resalta Profesores al entrar directamente en su ruta', () => {
    renderMenu('/academic-offer/teachers');

    expect(item('Profesores').classList.contains('Mui-selected')).toBe(true);
    expect(item('Cursos').classList.contains('Mui-selected')).toBe(false);
  });

  it('"Abrir AI" llama a onOpenAi sin navegar', () => {
    const onOpenAi = vi.fn();
    renderMenu('/academic-offer/courses', vi.fn(), onOpenAi);

    fireEvent.click(item('Abrir AI'));

    expect(onOpenAi).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('pathname').textContent).toBe('/academic-offer/courses');
  });

  it('no navega desde Configuración', () => {
    renderMenu('/academic-offer/courses');

    fireEvent.click(item('Configuración'));

    expect(screen.getByTestId('pathname').textContent).toBe('/academic-offer/courses');
  });
});
