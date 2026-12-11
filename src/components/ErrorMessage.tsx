import { XCircle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="w-full max-w-2xl bg-[#fbf1ec] dark:bg-[#2b1714] border border-[#a6362e]/40 dark:border-[#a6362e]/60 rounded-lg px-4 py-3 shadow-sm"
      dir="auto"
    >
      <div className="flex items-start gap-3">
        <XCircle className="h-4 w-4 mt-0.5 text-[#8b2626] dark:text-[#e07a6d] shrink-0" aria-hidden="true" />
        <p className="font-scripture text-base text-[#5c1b18] dark:text-[#f2c4bc]">{message}</p>
      </div>
    </div>
  );
}
