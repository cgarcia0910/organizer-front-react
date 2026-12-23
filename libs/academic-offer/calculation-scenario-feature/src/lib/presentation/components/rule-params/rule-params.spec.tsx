import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { createParamField } from './createParamField';
import { DaysHoursParamField } from './DaysHoursParamField';
import { DaysParamField } from './DaysParamField';
import { NumberParamField } from './NumberParamField';
import { TeacherParamField } from './TeacherParamField';

vi.mock('../../../application/use-cases/scenario-use-cases', () => ({
  getTeacherOptions: vi.fn(async () => ({
    items: [
      { id: 't1', firstName: 'Ana', lastName: 'Pérez' },
      { id: 't2', firstName: 'Luis', lastName: 'Gómez' },
    ],
    totalElements: 2,
  })),
}));

const param = (paramType: string) => ({ id: 'p1', name: 'Parámetro', paramType });

describe('campos de parámetro', () => {
  it('NumberParamField emite un number', () => {
    const onChange = vi.fn();
    render(<NumberParamField param={param('NUMBER')} value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Parámetro/), { target: { value: '4' } });
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('DaysParamField emite exactamente los días marcados', () => {
    const onChange = vi.fn();
    const { rerender } = render(<DaysParamField param={param('DAYS_SELECTOR')} value={[]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Lunes'));
    expect(onChange).toHaveBeenLastCalledWith(['MONDAY']);
    rerender(<DaysParamField param={param('DAYS_SELECTOR')} value={['MONDAY']} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Miércoles'));
    expect(onChange).toHaveBeenLastCalledWith(['MONDAY', 'WEDNESDAY']);
  });

  it('DaysHoursParamField emite exactamente las combinaciones marcadas', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DaysHoursParamField param={param('DAYS_HOURS_SELECTOR')} value={[]} onChange={onChange} />,
    );
    fireEvent.click(screen.getByLabelText('Lunes hora 1'));
    expect(onChange).toHaveBeenLastCalledWith([{ day: 'MONDAY', hour: 1 }]);
    rerender(
      <DaysHoursParamField
        param={param('DAYS_HOURS_SELECTOR')}
        value={[{ day: 'MONDAY', hour: 1 }]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText('Viernes hora 6'));
    expect(onChange).toHaveBeenLastCalledWith([
      { day: 'MONDAY', hour: 1 },
      { day: 'FRIDAY', hour: 6 },
    ]);
  });

  it('createParamField devuelve el componente por tipo y un aviso para tipos desconocidos', () => {
    expect(createParamField('NUMBER')).toBe(NumberParamField);
    expect(createParamField('DAYS_SELECTOR')).toBe(DaysParamField);
    expect(createParamField('DAYS_HOURS_SELECTOR')).toBe(DaysHoursParamField);
    expect(createParamField('TEACHER_SELECTOR')).toBe(TeacherParamField);
    const Unknown = createParamField('OTHER');
    render(<Unknown param={param('OTHER')} value="" onChange={() => undefined} />);
    expect(screen.getByText(/Tipo de parámetro no soportado/)).toBeTruthy();
  });

  it('TeacherParamField lista los profesores y emite el id elegido', async () => {
    const onChange = vi.fn();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <TeacherParamField param={param('TEACHER_SELECTOR')} value="" onChange={onChange} />
      </QueryClientProvider>,
    );
    const select = await screen.findByRole('combobox');
    await waitFor(() => expect(select.getAttribute('aria-disabled')).not.toBe('true'));
    fireEvent.mouseDown(select);
    fireEvent.click(await screen.findByRole('option', { name: 'Luis Gómez' }));
    expect(onChange).toHaveBeenCalledWith('t2');
  });
});
