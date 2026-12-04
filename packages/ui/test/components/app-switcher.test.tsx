import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ContactsAppIcon, CoreAppIcon } from '../../src/brand/app-icon.tsx';
import { AppSwitcher } from '../../src/components/app-switcher.tsx';

afterEach(cleanup);

describe('AppSwitcher', () => {
  it('opens a grid of app links from the dots button', async () => {
    render(
      <AppSwitcher
        apps={[
          { id: 'core', name: 'Ismou', href: 'http://core.test/', icon: <CoreAppIcon /> },
          {
            id: 'contacts',
            name: 'Contacts',
            href: 'http://contacts.test/',
            icon: <ContactsAppIcon />,
            current: true,
          },
        ]}
      />,
    );

    fireEvent.keyDown(screen.getByRole('button', { name: 'Apps' }), { key: 'Enter' });

    const core = await screen.findByRole('menuitem', { name: 'Ismou' });
    expect(core.getAttribute('href')).toBe('http://core.test/');
    const contacts = screen.getByRole('menuitem', { name: 'Contacts' });
    expect(contacts.getAttribute('aria-current')).toBe('page');
    expect(contacts.querySelector('[data-slot="app-icon"]')).not.toBeNull();
  });
});
