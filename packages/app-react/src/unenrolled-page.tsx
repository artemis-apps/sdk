import {
  type AppSessionState,
  CORE_ADMIN_APPS_PAGE_PATH,
  ENROLL_PARAM,
} from '@ismou-workspace/contracts';
import { useSharedMessages } from '@ismou-workspace/translations/react';
import { Button, CopyableCodeBlock, FullPageMessage } from '@ismou-workspace/ui';

export interface UnenrolledPageProps {
  session: Extract<AppSessionState, { status: 'unenrolled' }>;
}

/** Where the core reviews this app: its administration, told the app's URL (`ENROLL_PARAM`). */
export function enrollmentUrl(coreUrl: string, appUrl: string): string {
  const url = new URL(CORE_ADMIN_APPS_PAGE_PATH, coreUrl);
  url.searchParams.set(ENROLL_PARAM, appUrl);
  return url.href;
}

/**
 * What an app shows until an administrator enrolls it: a link to its review in the core, which
 * reads its manifest by itself, and the manifest, to paste when the core cannot reach the app.
 * The session state is polled meanwhile: the page goes on by itself once enrolled.
 */
export function UnenrolledPage({ session: { manifest, coreUrl } }: UnenrolledPageProps) {
  const t = useSharedMessages().platform;
  return (
    <FullPageMessage
      loading
      title={t.unenrolledTitle}
      description={t.unenrolledDescription}
      action={
        <Button asChild>
          <a href={enrollmentUrl(coreUrl, manifest.url)}>{t.reviewEnrollment}</a>
        </Button>
      }
    >
      <CopyableCodeBlock value={JSON.stringify(manifest, null, 2)} />
    </FullPageMessage>
  );
}
