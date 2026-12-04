import { useLocale, useSharedMessages } from '@ismou-workspace/translations/react';
import { CameraIcon, ImageIcon, ShuffleIcon, SparkleIcon, XIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { type FileRejection, useDropzone } from 'react-dropzone';
import { cn } from '../lib/cn.ts';
import { Button } from './button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog.tsx';
import { EntityAvatar } from './entity-avatar.tsx';

/** What the person picked: a photo to upload, or the generated face of a seed. */
export type AvatarChoice = { kind: 'photo'; file: File } | { kind: 'generated'; seed: string };

export interface AvatarPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Defaults to "Profile picture". */
  title?: string;
  description?: React.ReactNode;
  /** MIME types a photo may have (the server checks again). */
  acceptedTypes: readonly string[];
  /** Largest photo accepted, in bytes. */
  maxBytes: number;
  /** Saves the choice; the dialog closes when it resolves and shows its error when it rejects. */
  onSave: (choice: AvatarChoice) => Promise<unknown>;
  /** Draws a seed for a generated face. Defaults to a random UUID v4. */
  newSeed?: () => string;
}

const PREVIEW_SIZE = 176;

/** `image/png` → `PNG`, `image/webp` → `WebP`. */
function formatName(type: string): string {
  const subtype = type.split('/')[1] ?? type;
  return subtype === 'webp' ? 'WebP' : subtype.toUpperCase();
}

/** `PNG, JPEG or WebP`, in the language spoken. */
function listFormats(types: readonly string[], locale: string): string {
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format(types.map(formatName));
}

/** `1.5` (`1,5` in French): megabytes, to one decimal at most. */
function megabytes(bytes: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / (1024 * 1024));
}

/** A round preview with a small remove button on its edge. */
function ChosenPreview({
  children,
  removeLabel,
  onRemove,
}: {
  children: React.ReactNode;
  removeLabel: string;
  onRemove: () => void;
}) {
  return (
    <div className="relative">
      <div
        className="overflow-hidden rounded-full shadow-lg ring-1 ring-border"
        style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
      >
        {children}
      </div>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={removeLabel}
        title={removeLabel}
        onClick={(event) => {
          // Inside the drop zone: removing must not open the file picker.
          event.stopPropagation();
          onRemove();
        }}
        className="absolute top-2 right-2 rounded-full text-muted-foreground shadow-sm"
      >
        <XIcon />
      </Button>
    </div>
  );
}

/**
 * Changes an avatar, for an account or a contact. Split in two: on the left a large drop zone
 * for a photo (once chosen, the photo replaces it in a big circle, still accepting a drop),
 * on the right a button that draws a generated face. One choice at a time; Save applies it.
 */
export function AvatarPickerDialog({
  open,
  onOpenChange,
  title,
  description,
  acceptedTypes,
  maxBytes,
  onSave,
  newSeed = () => crypto.randomUUID(),
}: AvatarPickerDialogProps) {
  const messages = useSharedMessages();
  const t = messages.ui.avatarPicker;
  const locale = useLocale();
  const [choice, setChoice] = useState<AvatarChoice>();
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);

  const photo = choice?.kind === 'photo' ? choice.file : undefined;
  const photoUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : undefined), [photo]);
  useEffect(
    () => () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    },
    [photoUrl],
  );

  const formats = listFormats(acceptedTypes, locale);
  const maxMegabytes = megabytes(maxBytes, locale);

  function choose(next: AvatarChoice | undefined) {
    setChoice(next);
    setProblem(undefined);
  }

  function onDropRejected([rejection]: FileRejection[]) {
    const code = rejection?.errors[0]?.code;
    setProblem(
      code === 'file-too-large'
        ? t.tooLarge(maxMegabytes)
        : code === 'too-many-files'
          ? t.tooMany
          : t.wrongType(formats),
    );
  }

  const dropzone = useDropzone({
    accept: Object.fromEntries(acceptedTypes.map((type) => [type, []])),
    maxSize: maxBytes,
    multiple: false,
    disabled: saving,
    // Once a photo is shown, the zone only takes drops; the remove button brings it back.
    noClick: photo !== undefined,
    noKeyboard: photo !== undefined,
    onDropAccepted: ([file]) => file && choose({ kind: 'photo', file }),
    onDropRejected,
  });

  function changeOpen(next: boolean) {
    if (saving) return;
    if (!next) {
      setChoice(undefined);
      setProblem(undefined);
    }
    onOpenChange(next);
  }

  async function save() {
    if (!choice) return;
    setSaving(true);
    setProblem(undefined);
    try {
      await onSave(choice);
      setChoice(undefined);
      onOpenChange(false);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="gap-6 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title ?? t.title}</DialogTitle>
          <DialogDescription>{description ?? t.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-6">
          <section aria-label={t.uploadSection} className="flex flex-col gap-3">
            <div
              {...dropzone.getRootProps({
                'aria-label': photo ? t.replacePhoto : t.choosePhoto,
                className: cn(
                  'relative flex aspect-square flex-col items-center justify-center rounded-xl text-center outline-none transition-colors focus-ring',
                  !photo &&
                    'cursor-pointer gap-3 border-2 border-dashed bg-muted/40 px-6 hover:border-primary/40 hover:bg-primary-soft/50',
                  !photo && dropzone.isDragActive && 'border-primary bg-primary-soft',
                  photo && dropzone.isDragActive && 'bg-primary-soft',
                ),
              })}
            >
              <input {...dropzone.getInputProps({ 'aria-label': t.photo })} />
              {photo && photoUrl ? (
                <ChosenPreview removeLabel={t.removePhoto} onRemove={() => choose(undefined)}>
                  <img src={photoUrl} alt={t.yourPick} className="size-full object-cover" />
                </ChosenPreview>
              ) : (
                <>
                  <ImageIcon aria-hidden weight="light" className="size-9 text-muted-foreground" />
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-sm">
                      {dropzone.isDragActive ? t.dropItHere : t.dropHere}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {t.browse.before}
                      <span className="font-medium text-primary">{t.browse.link}</span>
                      {t.browse.after}
                    </p>
                  </div>
                  <p className="text-muted-foreground text-xs">{t.limits(formats, maxMegabytes)}</p>
                </>
              )}
            </div>
          </section>

          <div aria-hidden className="flex items-center gap-3 sm:flex-col">
            <span className="h-px flex-1 bg-border sm:h-auto sm:w-px" />
            <span className="text-muted-foreground text-xs uppercase tracking-wider">
              {messages.common.or}
            </span>
            <span className="h-px flex-1 bg-border sm:h-auto sm:w-px" />
          </div>

          <section aria-label={t.generateSection} className="flex flex-col gap-3">
            <div className="flex aspect-square flex-col items-center justify-center gap-4 rounded-xl">
              {choice?.kind === 'generated' ? (
                <>
                  <ChosenPreview removeLabel={t.removeGenerated} onRemove={() => choose(undefined)}>
                    <EntityAvatar name={choice.seed} size={PREVIEW_SIZE} label={t.generatedFace} />
                  </ChosenPreview>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={saving}
                    onClick={() => choose({ kind: 'generated', seed: newSeed() })}
                  >
                    <ShuffleIcon />
                    {t.another}
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  disabled={saving}
                  onClick={() => choose({ kind: 'generated', seed: newSeed() })}
                >
                  <SparkleIcon />
                  {t.generate}
                </Button>
              )}
            </div>
          </section>
        </div>

        <DialogFooter className="items-center sm:justify-between">
          <p
            role={problem ? 'alert' : undefined}
            className="min-h-5 text-danger-foreground text-sm"
          >
            {problem}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="ghost" disabled={saving} onClick={() => changeOpen(false)}>
              {messages.common.cancel}
            </Button>
            <Button disabled={!choice || saving} onClick={save} loading={saving}>
              {messages.common.save}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export interface EditableAvatarProps {
  /** The avatar itself (an `EntityAvatar`). */
  children: React.ReactNode;
  /** Accessible name, e.g. "Change your profile picture". */
  label: string;
  onClick: () => void;
  className?: string;
}

/** An avatar that opens its editor: a camera appears over it on hover and focus. */
export function EditableAvatar({ children, label, onClick, className }: EditableAvatarProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'group relative inline-flex shrink-0 rounded-full outline-none transition-shadow hover:ring-4 hover:ring-primary-soft focus-ring',
        className,
      )}
    >
      {children}
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [&_svg]:size-6"
      >
        <CameraIcon />
      </span>
    </button>
  );
}
