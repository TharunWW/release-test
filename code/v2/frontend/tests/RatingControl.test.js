import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import RatingControl from '../src/components/tasks/RatingControl';
import apiClient from '../src/api/apiClient';

jest.mock('../src/api/apiClient', () => ({
  __esModule: true,
  default: { put: jest.fn(), get: jest.fn(), post: jest.fn(), del: jest.fn(), patch: jest.fn() },
}));

describe('RatingControl', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows "Not rated yet" when there is no rating', () => {
    render(<RatingControl taskId="t1" myRating={null} />);
    expect(screen.getByText('Not rated yet')).toBeInTheDocument();
  });

  it('shows the existing rating', () => {
    render(<RatingControl taskId="t1" myRating={4} />);
    expect(screen.getByText('Your rating: 4/5')).toBeInTheDocument();
  });

  it('saves a clicked star via PUT and shows the new value', async () => {
    apiClient.put.mockResolvedValueOnce({ feedback: { rating: 5 } });
    const onRated = jest.fn();
    render(<RatingControl taskId="t1" myRating={null} onRated={onRated} />);

    fireEvent.click(screen.getByTestId('rating-star-t1-5'));

    expect(screen.getByText('Your rating: 5/5')).toBeInTheDocument();
    await waitFor(() =>
      expect(apiClient.put).toHaveBeenCalledWith('/api/tasks/t1/feedback', { rating: 5 })
    );
    await waitFor(() => expect(onRated).toHaveBeenCalledWith('t1', 5));
  });

  it('reverts and shows an inline error when the save fails', async () => {
    apiClient.put.mockRejectedValueOnce(new Error('Server exploded'));
    render(<RatingControl taskId="t1" myRating={2} />);

    fireEvent.click(screen.getByTestId('rating-star-t1-5'));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Server exploded'));
    expect(screen.getByText('Your rating: 2/5')).toBeInTheDocument();
  });
});
