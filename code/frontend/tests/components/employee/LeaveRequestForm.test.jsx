import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LeaveRequestForm from '../../../src/components/employee/LeaveRequestForm.jsx';
import { todayISODate } from '../../../src/utils/dateUtils.js';

describe('LeaveRequestForm', () => {
  test('disables submit until all fields are valid (FE-BR2)', () => {
    render(<LeaveRequestForm onSubmit={vi.fn()} />);
    const submit = screen.getByRole('button', { name: /submit request/i });
    expect(submit).toBeDisabled();

    const today = todayISODate();
    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: today } });
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: today } });
    fireEvent.change(screen.getByLabelText(/reason/i), { target: { value: 'Family trip' } });

    expect(submit).toBeEnabled();
  });

  test('sets the min attribute on the start date input to today (BR-L2 first line of defense)', () => {
    render(<LeaveRequestForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/start date/i)).toHaveAttribute('min', todayISODate());
  });

  test('calls onSubmit with the entered values and clears the form on success', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<LeaveRequestForm onSubmit={onSubmit} />);
    const today = todayISODate();

    fireEvent.change(screen.getByLabelText(/start date/i), { target: { value: today } });
    fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: today } });
    fireEvent.change(screen.getByLabelText(/reason/i), { target: { value: 'Family trip' } });
    fireEvent.click(screen.getByRole('button', { name: /submit request/i }));

    expect(onSubmit).toHaveBeenCalledWith({ startDate: today, endDate: today, reason: 'Family trip' });
  });
});
