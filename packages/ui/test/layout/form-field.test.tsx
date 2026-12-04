import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Input } from '../../src/components/input.tsx';
import { FormField } from '../../src/layout/form-field.tsx';

afterEach(cleanup);

describe('FormField', () => {
  it('associates the label with the control', () => {
    render(
      <FormField label="Email" htmlFor="email">
        <Input type="email" />
      </FormField>,
    );
    const input = screen.getByLabelText('Email');

    expect(input.id).toBe('email');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('describes the control with its hint', () => {
    render(
      <FormField label="Name" htmlFor="name" hint="Shown to other accounts.">
        <Input />
      </FormField>,
    );

    expect(screen.getByLabelText('Name').getAttribute('aria-describedby')).toBe('name-hint');
    expect(screen.getByText('Shown to other accounts.').id).toBe('name-hint');
  });

  it('marks the control invalid and describes it with the error and hint', () => {
    render(
      <FormField
        label="Password"
        htmlFor="password"
        hint="At least 12 characters."
        error="Too short."
      >
        <Input type="password" />
      </FormField>,
    );
    const input = screen.getByLabelText('Password');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('password-hint password-error');
    expect(screen.getByText('Too short.').id).toBe('password-error');
  });
});
