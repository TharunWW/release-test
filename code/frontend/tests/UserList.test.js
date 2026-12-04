import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserList from '../src/components/admin/UserList';

describe('UserList', () => {
  const users = [
    { id: '1', email: 'admin@test.com', role: 'admin' },
    { id: '2', email: 'user@example.com', role: 'user' },
  ];

  it('renders every user with their role selector (US-07)', () => {
    render(<UserList users={users} currentUserId="1" onChangeRole={jest.fn()} onDeleteUser={jest.fn()} />);
    expect(screen.getByText('admin@test.com')).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
  });

  it('calls onChangeRole when a role is changed (US-09)', async () => {
    const onChangeRole = jest.fn();
    render(<UserList users={users} currentUserId="1" onChangeRole={onChangeRole} onDeleteUser={jest.fn()} />);

    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[1], 'admin');

    expect(onChangeRole).toHaveBeenCalledWith(users[1], 'admin');
  });

  it('opens a confirmation dialog before deleting a user (US-10)', async () => {
    render(<UserList users={users} currentUserId="1" onChangeRole={jest.fn()} onDeleteUser={jest.fn()} />);

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await userEvent.click(deleteButtons[1]);

    expect(screen.getByText('Delete user?')).toBeInTheDocument();
  });
});
