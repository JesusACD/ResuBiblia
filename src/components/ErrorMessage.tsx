import { XCircle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="w-full max-w-3xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/70 rounded-2xl p-4"
      dir="auto"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <XCircle className="h-5 w-5 text-red-500 dark:text-red-400" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-red-700 dark:text-red-200">{message}</p>
      </div>
    </div>
  );
}
