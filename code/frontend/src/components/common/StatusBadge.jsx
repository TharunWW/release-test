import { CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_STYLES = {
  Pending: { classes: 'bg-amber-100 text-amber-800', Icon: Clock },
  Approved: { classes: 'bg-green-100 text-green-800', Icon: CheckCircle2 },
  Rejected: { classes: 'bg-red-100 text-red-800', Icon: XCircle },
};

/** Semantic status badge (Pending/Approved/Rejected) per the styling approach. */
export default function StatusBadge({ status }) {
  const { classes, Icon } = STATUS_STYLES[status] || STATUS_STYLES.Pending;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-medium ${classes}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}
