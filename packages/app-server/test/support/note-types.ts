import { defineEntityType, type EntityTypeMessages } from '@ismou-workspace/contracts';
import { z } from 'zod';

const messages = (name: string): EntityTypeMessages => ({
  name,
  plural: `${name}s`,
  permissions: {
    read: { label: 'Read', description: '' },
    write: { label: 'Write', description: '' },
    share: { label: 'Share', description: '' },
  },
  operations: {},
  kinds: {},
  actions: {},
});

/** Types of the tests: folders of notes. */
export const folderType = defineEntityType({
  id: 'notes.folder',
  version: 1,
  parent: null,
  titleFields: ['name'],
  data: z.object({ name: z.string() }),
  permissions: { read: null, write: 'read', share: 'read' },
  operations: { list: 'read', read: 'read' },
  messages: { en: messages('Folder') },
});

export const NoteSchema = z.object({ text: z.string() });

/** Notes are `plain` or `rich`: other apps `open` them (a page), `preview` them (a server). */

export const noteType = defineEntityType({
  id: 'notes.note',
  version: 1,
  parent: folderType.id,
  titleFields: ['text'],
  data: NoteSchema,
  permissions: { read: null, write: 'read', share: 'read' },
  operations: {
    list: 'read',
    read: 'read',
    create: 'write',
    update: 'write',
    delete: 'write',
    archive: 'write',
    picture: 'read',
  },
  kinds: ['plain', 'rich'],
  actions: {
    open: { permission: 'read', target: 'page' },
    preview: { permission: 'read', target: 'server' },
  },
  messages: {
    en: {
      ...messages('Note'),
      kinds: { plain: 'Plain', rich: 'Rich' },
      actions: { open: 'Open with {app}', preview: 'Preview with {app}' },
    },
  },
});
