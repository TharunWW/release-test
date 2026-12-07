import React from 'react';
import { render, screen } from '@testing-library/react';
import AllFeedbackList from '../src/components/admin/AllFeedbackList';

describe('AllFeedbackList (US-13)', () => {
  it('shows the empty state when there is no feedback', () => {
    render(<AllFeedbackList feedback={[]} />);
    expect(screen.getByText('No feedback yet')).toBeInTheDocument();
  });

  it('renders task, user, rating and date for each entry', () => {
    render(
      <AllFeedbackList
        feedback={[
          {
            id: 'f1',
            taskId: 't1',
            taskTitle: 'Write report',
            userEmail: 'a@example.com',
            rating: 4,
            createdAt: '2024-05-01T10:00:00.000Z',
          },
        ]}
      />
    );
    expect(screen.getByText('Write report')).toBeInTheDocument();
    expect(screen.getByText('a@example.com')).toBeInTheDocument();
    expect(screen.getByText('4/5')).toBeInTheDocument();
  });

  it('is read-only: no delete or edit controls', () => {
    render(
      <AllFeedbackList
        feedback={[{ id: 'f1', taskId: 't1', taskTitle: 'T', userEmail: 'a@example.com', rating: 5, createdAt: '2024-05-01T10:00:00.000Z' }]}
      />
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
