import type * as React from 'react';

export interface AppShellProps {
  appName: string;
  navigation?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * @deprecated Use `AppFrame` (sidebar + topbar shell). Kept until every app has migrated.
 */
export function AppShell({ appName, navigation, actions, children }: AppShellProps) {
  return (
    <div data-slot="app-shell" className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6">
          <span className="font-semibold text-sm tracking-tight">{appName}</span>
          {navigation && (
            <nav className="flex min-w-0 items-center gap-1 text-sm">{navigation}</nav>
          )}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
