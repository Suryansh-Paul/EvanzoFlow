import { AlertTriangle, RefreshCw } from 'lucide-react';
import Button from './Button';

// Accepts an Axios error (preferred) or a plain message.
export default function ErrorState({ error, message, onRetry, className = '' }) {
  const text = message || error?.parsed?.message || error?.message || 'Something went wrong while loading this.';
  return (
    <div role="alert" className={`flex flex-col items-center rounded-lg border border-red-500/15 bg-red-500/[0.04] px-6 py-12 text-center ${className}`}>
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-red-300">
        <AlertTriangle size={18} />
      </span>
      <h3 className="text-base font-medium text-fg">We couldn’t load this</h3>
      <p className="mt-2 max-w-md text-sm text-fg-2">{text}</p>
      {onRetry && (
        <Button className="mt-6" icon={RefreshCw} onClick={onRetry}>Try again</Button>
      )}
    </div>
  );
}
