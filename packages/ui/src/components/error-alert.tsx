import { WarningCircleIcon } from '@phosphor-icons/react';
import { Alert, AlertDescription, AlertTitle } from './alert.tsx';

export interface ErrorAlertProps {
  title: string;
  /** The failure. `null` renders nothing, so a mutation's `error` can be passed as is. */
  error: Error | null;
}

/** A failed request, shown inline with its message. */
export function ErrorAlert({ title, error }: ErrorAlertProps) {
  if (!error) return null;
  return (
    <Alert variant="danger">
      <WarningCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  );
}
