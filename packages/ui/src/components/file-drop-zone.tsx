import { CloudArrowUpIcon } from '@phosphor-icons/react';
import * as React from 'react';
import { type FileWithPath, useDropzone } from 'react-dropzone';

/** A file to upload, with the folders it sits in when a whole folder was dropped or picked. */
export interface PickedFile {
  file: File;
  /** The folders from the dropped or picked one down to the file's own: `['Photos', '2024']`. */
  folders: string[];
}

/**
 * Where a file sits in what was dropped or picked: browsers give `/Photos/2024/a.jpg` for a
 * dropped folder, `Photos/2024/a.jpg` for a picked one and `./a.jpg` for a lone file.
 */
function toPickedFile(file: File): PickedFile {
  const withPath = file as Partial<FileWithPath>;
  const path = withPath.relativePath || withPath.path || file.webkitRelativePath || file.name;
  const segments = path.split('/').filter((segment) => segment !== '' && segment !== '.');
  return { file, folders: segments.slice(0, -1) };
}

export interface FileDropZoneProps {
  /** Where the files go, in the overlay: "Drop files to upload them to Projects". */
  label: React.ReactNode;
  onDrop: (files: PickedFile[]) => void;
  /** Files can't be dropped (no permission): the overlay never shows. */
  disabled?: boolean;
  /** The region receiving the files, e.g. the whole app frame. */
  children: React.ReactNode;
}

/**
 * Takes the files and folders dragged from the computer over its region: an overlay says where
 * they will go while they are over it. Drags inside the page (`useDragSource`) are not files and
 * never show it.
 */
export function FileDropZone({ label, onDrop, disabled = false, children }: FileDropZoneProps) {
  const { getRootProps, isDragActive } = useDropzone({
    onDrop: (accepted) => onDrop(accepted.map(toPickedFile)),
    noClick: true,
    noKeyboard: true,
    disabled,
  });
  return (
    <div data-slot="file-drop-zone" {...getRootProps({ className: 'contents' })}>
      {children}
      {isDragActive && (
        <div
          aria-live="polite"
          className="fade-in-0 pointer-events-none fixed inset-2 z-50 flex animate-in items-center justify-center rounded-2xl border-2 border-primary border-dashed bg-primary-soft/85 backdrop-blur-xs duration-150"
        >
          <div className="flex max-w-sm flex-col items-center gap-3 text-center">
            <CloudArrowUpIcon aria-hidden className="size-12 text-primary" />
            <p className="text-balance font-semibold text-foreground text-lg">{label}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export interface FilePickerOptions {
  onPick: (files: PickedFile[]) => void;
  /** Picks a whole folder (and everything in it) instead of files. */
  directory?: boolean;
}

/**
 * Opens the system's file (or folder) picker: render `input` once, call `open` from a button or
 * a menu item.
 */
export function useFilePicker({ onPick, directory = false }: FilePickerOptions) {
  const ref = React.useRef<HTMLInputElement>(null);
  const open = React.useCallback(() => ref.current?.click(), []);
  const input = (
    <input
      ref={ref}
      type="file"
      multiple
      hidden
      // A non-standard attribute every current browser supports: picks a folder.
      {...(directory ? { webkitdirectory: '' } : {})}
      onChange={(event) => {
        const files = [...(event.currentTarget.files ?? [])];
        // Picking the same files again must fire again.
        event.currentTarget.value = '';
        if (files.length > 0) onPick(files.map(toPickedFile));
      }}
    />
  );
  return { open, input };
}
