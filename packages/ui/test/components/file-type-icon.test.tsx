import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import folderIcon from '../../src/brand/favicons/drive.svg';
import documentIcon from '../../src/brand/file-icons/document.svg';
import { FileTypeIcon, fileCategoryOf } from '../../src/components/file-type-icon.tsx';

describe('file categories', () => {
  it('trusts a precise declared type first', () => {
    expect(fileCategoryOf('application/pdf', 'scan')).toBe('pdf');
    expect(fileCategoryOf('image/png', 'photo.txt')).toBe('image');
    expect(fileCategoryOf('video/mp4')).toBe('video');
  });

  it('falls back on the extension when the type is vague', () => {
    expect(fileCategoryOf('application/octet-stream', 'budget.XLSX')).toBe('spreadsheet');
    expect(fileCategoryOf('', 'slides.pptx')).toBe('presentation');
    expect(fileCategoryOf(null, 'main.ts')).toBe('code');
    expect(fileCategoryOf('text/plain', 'notes')).toBe('text');
    expect(fileCategoryOf(undefined, '.env')).toBe('other');
  });

  it('draws the thumbnail when there is one, the icon of the category otherwise', () => {
    const { container, rerender } = render(<FileTypeIcon kind="folder" />);
    expect(container.querySelector('[data-category="folder"]')?.getAttribute('src')).toBe(
      folderIcon,
    );

    rerender(<FileTypeIcon kind="file" contentType="image/png" thumbnailUrl="/thumb.webp" />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/thumb.webp');
  });

  it("draws the icon of the kind in place of the category's, after the thumbnail", () => {
    const { container, rerender } = render(
      <FileTypeIcon kind="file" name="report.docx" iconUrl="/icons/document.svg" />,
    );
    const icon = () => container.querySelector('img');
    expect(icon()?.getAttribute('src')).toBe('/icons/document.svg');

    rerender(
      <FileTypeIcon
        kind="file"
        name="report.docx"
        iconUrl="/icons/document.svg"
        thumbnailUrl="/thumb.webp"
      />,
    );
    expect(icon()?.getAttribute('src')).toBe('/thumb.webp');
  });

  it("falls back on the next picture, then the category's icon, when one fails to load", () => {
    const { container } = render(
      <FileTypeIcon
        kind="file"
        name="report.docx"
        iconUrl="/icons/document.svg"
        thumbnailUrl="/thumb.webp"
      />,
    );
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/icons/document.svg');

    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.querySelector('[data-category="document"]')?.getAttribute('src')).toBe(
      documentIcon,
    );
  });
});
