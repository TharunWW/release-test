import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../src/components/tasks/TaskForm';

describe('TaskForm', () => {
  it('rejects an empty title (required field)', async () => {
    const onSubmit = jest.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /add task/i }));

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed title and description', async () => {
    const onSubmit = jest.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Title'), '  Buy milk  ');
    await userEvent.type(screen.getByLabelText('Description'), '  2% milk  ');
    await userEvent.click(screen.getByRole('button', { name: /add task/i }));

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Buy milk', description: '2% milk' });
  });

  it('pre-fills fields when editing an existing task', () => {
    render(
      <TaskForm
        initialTask={{ id: '1', title: 'Existing', description: 'Existing desc' }}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByLabelText('Title')).toHaveValue('Existing');
    expect(screen.getByLabelText('Description')).toHaveValue('Existing desc');
  });
});
