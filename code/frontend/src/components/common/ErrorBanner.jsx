import { AlertTriangle } from 'lucide-react';

/** Visually distinct error panel (FE-BR7) — never a raw/unparsed or generic message. */
export default function ErrorBanner({ message }) {
  if (!message) return null;

  return (
    <div
      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      role="alert"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
