import { useSharedMessages } from '@ismou-workspace/translations/react';
import type * as React from 'react';
import { Button } from '../components/button.tsx';
import { FullPageMessage } from './full-page-message.tsx';

export interface RouteErrorMessageProps {
  /** An unknown route rather than an unexpected rendering error. */
  notFound: boolean;
  /** A link back to the home page, typically the router's `<Link>`. */
  homeLink: React.ReactElement;
}

/** Full-page message for unknown routes and unexpected rendering errors. */
export function RouteErrorMessage({ notFound, homeLink }: RouteErrorMessageProps) {
  const t = useSharedMessages().ui.routeError;
  return (
    <FullPageMessage
      title={notFound ? t.notFoundTitle : t.errorTitle}
      description={notFound ? t.notFoundDescription : t.errorDescription}
      action={
        <Button asChild variant="outline">
          {homeLink}
        </Button>
      }
    />
  );
}
