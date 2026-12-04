import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import UserFormModal from '../../../src/components/admin/UserFormModal.jsx';

describe('UserFormModal', () => {
  test('disables submit until name, email and password are valid in create mode (FE-BR1, FE-BR3)', () => {
    render(<UserFormModal mode="create" onClose={() => {}} onSubmit={vi.fn()} />);
    expect(screen.getByRole('button', { name: /create user/i })).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'alice@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'short' } });
    expect(screen.getByRole('button', { name: /create user/i })).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'longenough1' } });
    expect(screen.getByRole('button', { name: /create user/i })).toBeEnabled();
  });

  test('calls onSubmit with the entered values in create mode', () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<UserFormModal mode="create" onClose={() => {}} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/^name$/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'alice@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'longenough1' } });
    fireEvent.click(screen.getByRole('button', { name: /create user/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'longenough1',
      role: 'Employee',
    });
  });

  test('edit mode omits the password field and is enabled without one', () => {
    render(
      <UserFormModal
        mode="edit"
        initialValues={{ id: '1', name: 'Bob', email: 'bob@example.com', role: 'Manager' }}
        onClose={() => {}}
        onSubmit={vi.fn()}
      />
    );
    expect(screen.queryByLabelText(/^password$/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save changes/i })).toBeEnabled();
  });
});
