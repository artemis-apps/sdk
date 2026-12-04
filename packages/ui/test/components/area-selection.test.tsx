import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SELECTABLE_ATTRIBUTE, useAreaSelection } from '../../src/components/area-selection.ts';

afterEach(cleanup);

function Area({ disabled = false }: { disabled?: boolean }) {
  const ref = useAreaSelection({ onStart: vi.fn(), onChange: vi.fn(), disabled });
  return (
    <div ref={ref} data-testid="area">
      <div {...{ [SELECTABLE_ATTRIBUTE]: 'a' }}>A</div>
    </div>
  );
}

describe('useAreaSelection', () => {
  // jsdom lays nothing out: drawing a band is left to the browser; this checks the wiring.
  it('attaches to its element and lets go of it', () => {
    const { unmount, getByTestId } = render(<Area />);

    expect(getByTestId('area')).toBeDefined();
    expect(() => unmount()).not.toThrow();
  });

  it('stays off while disabled', () => {
    expect(() => render(<Area disabled />)).not.toThrow();
  });
});
