import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ViewerDialog, ViewerImage, ViewerVideo } from '../../src/components/viewer-dialog.tsx';

afterEach(cleanup);

function renderViewer() {
  const onOpenChange = vi.fn();
  render(
    <ViewerDialog open onOpenChange={onOpenChange} title="photo.png">
      <ViewerImage src="data:image/png;base64," alt="photo.png" />
    </ViewerDialog>,
  );
  return onOpenChange;
}

describe('ViewerDialog', () => {
  it('closes on a click beside what it shows', async () => {
    const onOpenChange = renderViewer();

    // Radix listens for clicks outside a moment after opening.
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Beside it, the pointer passes through the viewer to its backdrop.
    const backdrop = document.querySelector('[data-slot="viewer-backdrop"]');
    if (!backdrop) throw new Error('No backdrop.');
    // A click, as browsers send it: Radix dismisses on the click after the press.
    fireEvent.pointerDown(backdrop, { button: 0, pointerType: 'mouse' });
    fireEvent.click(backdrop);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes on a click on the bar, beside its title and buttons', async () => {
    const onOpenChange = renderViewer();
    await new Promise((resolve) => setTimeout(resolve, 0));

    // The empty width of the title's column, past the title's text.
    const titleColumn = screen.getByRole('heading', { name: 'photo.png' }).parentElement;
    if (!titleColumn) throw new Error('No title column.');
    fireEvent.click(titleColumn);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('stays open on a click on what it shows', async () => {
    const onOpenChange = renderViewer();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const image = screen.getByRole('img', { name: 'photo.png' });
    fireEvent.pointerDown(image, { button: 0, pointerType: 'mouse' });
    fireEvent.click(image);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('ViewerDialog arrows', () => {
  it('go to the neighbours, but seek in a video that has the focus', () => {
    const onNext = vi.fn();
    render(
      <ViewerDialog open onOpenChange={vi.fn()} title="clip.mp4" onNext={onNext}>
        <ViewerVideo src="data:video/mp4;base64," title="clip.mp4" />
      </ViewerDialog>,
    );

    const video = document.querySelector('[data-slot="viewer-video"]');
    if (!video) throw new Error('No video.');
    fireEvent.keyDown(video, { key: 'ArrowRight' });
    expect(onNext).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
    expect(onNext).toHaveBeenCalledOnce();
  });
});
