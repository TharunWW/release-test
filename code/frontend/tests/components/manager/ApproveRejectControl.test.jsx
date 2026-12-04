import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ApproveRejectControl from '../../../src/components/manager/ApproveRejectControl.jsx';

const request = { id: 'req-1' };

describe('ApproveRejectControl', () => {
  test('calls onApprove with the request id and trimmed comment (FE-BR5)', () => {
    const onApprove = vi.fn().mockResolvedValue(undefined);
    render(<ApproveRejectControl request={request} onApprove={onApprove} onReject={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText(/optional comment/i), { target: { value: '  Looks good  ' } });
    fireEvent.click(screen.getByRole('button', { name: /approve/i }));

    expect(onApprove).toHaveBeenCalledWith('req-1', 'Looks good');
  });

  test('calls onReject with the request id and undefined when no comment is entered', () => {
    const onReject = vi.fn().mockResolvedValue(undefined);
    render(<ApproveRejectControl request={request} onApprove={vi.fn()} onReject={onReject} />);

    fireEvent.click(screen.getByRole('button', { name: /reject/i }));

    expect(onReject).toHaveBeenCalledWith('req-1', undefined);
  });

  test('shows an error banner when the action fails (e.g. 409 CONFLICT)', async () => {
    const onApprove = vi.fn().mockRejectedValue(new Error('Request is no longer pending'));
    render(<ApproveRejectControl request={request} onApprove={onApprove} onReject={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /approve/i }));

    expect(await screen.findByText('Request is no longer pending')).toBeInTheDocument();
  });
});
