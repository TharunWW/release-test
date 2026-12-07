import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';

const STARS = [1, 2, 3, 4, 5];

/**
 * US-11/US-12: five-star rating input for the caller's OWN rating of a task.
 * Optimistic update; reverts with an inline error if the save fails.
 * Saves via PUT /api/tasks/:taskId/feedback { rating }.
 */
export default function RatingControl({ taskId, myRating = null, onRated }) {
  const [rating, setRating] = useState(myRating);
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setRating(myRating);
  }, [myRating]);

  async function handleSelect(value) {
    if (saving) return;
    const previous = rating;
    setRating(value);
    setError(null);
    setSaving(true);
    try {
      await apiClient.put(`/api/tasks/${taskId}/feedback`, { rating: value });
      if (onRated) onRated(taskId, value);
    } catch (err) {
      setRating(previous);
      setError(err.message || 'Unable to save your rating.');
    } finally {
      setSaving(false);
    }
  }

  const shown = hover || rating || 0;

  return (
    <div className="mt-3" data-testid={`rating-control-${taskId}`}>
      <div className="flex items-center gap-2">
        <div
          className="flex items-center"
          role="radiogroup"
          aria-label="Rate this task"
          onMouseLeave={() => setHover(0)}
        >
          {STARS.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
              data-testid={`rating-star-${taskId}-${value}`}
              disabled={saving}
              onClick={() => handleSelect(value)}
              onMouseEnter={() => setHover(value)}
              onFocus={() => setHover(value)}
              onBlur={() => setHover(0)}
              className="rounded p-0.5 text-xl leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className={value <= shown ? 'text-amber-400' : 'text-neutral-300'} aria-hidden="true">
                ★
              </span>
            </button>
          ))}
        </div>
        <span className="text-xs text-neutral-500" data-testid={`rating-label-${taskId}`}>
          {rating ? `Your rating: ${rating}/5` : 'Not rated yet'}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-1 rounded-md bg-red-50 px-2 py-1 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
