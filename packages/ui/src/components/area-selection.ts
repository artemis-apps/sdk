import SelectionArea from '@viselect/vanilla';
import * as React from 'react';

/** What the area picks: elements carrying their id in this attribute. */
export const SELECTABLE_ATTRIBUTE = 'data-selectable-id';

export interface AreaSelectionOptions {
  /**
   * A band starts: `additive` when Ctrl/⌘ or Shift is held, which adds to what is picked
   * instead of replacing it.
   */
  onStart: (additive: boolean) => void;
  /** The ids of the elements the band covers now (`SELECTABLE_ATTRIBUTE`). */
  onChange: (ids: string[]) => void;
  /** No band, e.g. while the list is loading. */
  disabled?: boolean;
}

/** While a band is drawn, the text under it is not selected: the browser starts on the press. */
function holdTextSelection(): () => void {
  window.getSelection()?.removeAllRanges();
  const { style } = document.documentElement;
  const previous = style.userSelect;
  style.userSelect = 'none';
  return () => {
    style.userSelect = previous;
  };
}

/**
 * Picks elements by drawing a band over them, as in a file manager: pressed beside them inside
 * the scrolling element it is given (`ref`), the pointer draws a band that picks every element
 * it touches (`SELECTABLE_ATTRIBUTE`), and scrolls near the edges. Pressing on an element leaves
 * it to its own handlers (a click, a drag).
 */
export function useAreaSelection({ onStart, onChange, disabled = false }: AreaSelectionOptions) {
  const callbacks = React.useRef({ onStart, onChange });
  callbacks.current = { onStart, onChange };
  const [container, setContainer] = React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!container || disabled) return;
    const selector = `[${SELECTABLE_ATTRIBUTE}]`;
    const area = new SelectionArea({
      selectables: [selector],
      startAreas: [container],
      boundaries: [container],
      selectionAreaClass: 'selection-area',
      behaviour: {
        startThreshold: 8,
        overlap: 'keep',
        intersect: 'touch',
        scrolling: { speedDivider: 10, manualSpeed: 750, startScrollMargins: { x: 0, y: 24 } },
      },
      features: { touch: true, range: false, singleTap: { allow: false, intersect: 'native' } },
    });
    // The browser sends a click once the button is released: after a band, it isn't one. It is
    // swallowed here, whenever it comes, until the next press.
    let moved = false;
    const swallowBandClick = (event: MouseEvent) => {
      if (!moved) return;
      moved = false;
      event.stopPropagation();
      event.preventDefault();
    };
    container.addEventListener('click', swallowBandClick, { capture: true });
    let releaseTextSelection: (() => void) | undefined;
    area
      .on('beforestart', ({ event }) => {
        moved = false;
        // The main button only, and beside the elements: on one, it's that element's press.
        // (`TouchEvent` isn't defined everywhere: no `instanceof` on it.)
        if (!event) return false;
        if ('button' in event && event.button !== 0) return false;
        return !(event.target as Element | null)?.closest(selector);
      })
      .on('start', ({ event }) => {
        moved = true;
        releaseTextSelection = holdTextSelection();
        const additive = !!event && (event.ctrlKey || event.metaKey || event.shiftKey);
        if (!additive) area.clearSelection();
        callbacks.current.onStart(additive);
      })
      .on('move', ({ store }) => {
        const ids = store.selected
          .map((element) => element.getAttribute(SELECTABLE_ATTRIBUTE))
          .filter((id): id is string => id !== null);
        callbacks.current.onChange(ids);
      })
      .on('stop', () => {
        releaseTextSelection?.();
        releaseTextSelection = undefined;
        area.clearSelection(false, true);
      });
    return () => {
      releaseTextSelection?.();
      container.removeEventListener('click', swallowBandClick, { capture: true });
      area.destroy();
    };
  }, [container, disabled]);

  return setContainer;
}
