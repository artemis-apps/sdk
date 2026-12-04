import { useSharedMessages } from '@ismou-workspace/translations/react';
import { Button } from '../components/button.tsx';
import { FullPageMessage } from './full-page-message.tsx';

export interface RetryMessageProps {
  /** What could not be reached, as in "Unable to reach <serviceName>". */
  serviceName: string;
  error: Error;
  onRetry: () => void;
}

/** Full-page error for a request the whole page depends on, with a way to try again. */
export function RetryMessage({ serviceName, error, onRetry }: RetryMessageProps) {
  const t = useSharedMessages();
  return (
    <FullPageMessage
      title={t.ui.retryMessage.title(serviceName)}
      description={error.message}
      action={
        <Button variant="outline" onClick={onRetry}>
          {t.common.retry}
        </Button>
      }
    />
  );
}
