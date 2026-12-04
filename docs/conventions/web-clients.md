# Web clients (`web/` of an app or of the core)

```
web/src/
  main.tsx                 mounts providers + router. No logic.
  app.router.tsx           routes → pages
  app.paths.ts             client-side paths
  styles.css               @import "@ismou-workspace/ui/styles.css" + @source for the app
  pages/<name>.page.tsx    one page per route; composes features
  features/<feature>/      components and hooks of one feature (layout in features/layout)
  api/<resource>.api.ts    typed HTTP calls (web-kit fetchJson + contract schemas)
```

A web client hosting several interfaces (the core: Account, Admin, sign-in) gives each one a top-level folder (`src/<interface>/`) with that same `pages/`, `features/`, `api/` layout, plus `src/shared/` for what they truly share. Interfaces never import each other, and each is a lazy route of `app.router.tsx`.

- UI comes from `@ismou-workspace/ui` only, following [`docs/design-system.md`](../design-system.md): apps assemble design-system components, with no ad-hoc styling.
- Data fetching lives in `use-*.ts` hooks; components only render.
- Entities, of this app or any other provider, come through the relay with `@ismou-workspace/app-react` (`useEntities`, `createEntity`, `updateEntity`, `deleteEntity`, `entityOperationUrl`, `useEntityTypes`): never from a route of the app's own server. Actions are offered by what the entity allows (`useEntityAbility`: its provider implements the operation, the account holds its permission, the app received it), and sharing is always `EntityShareDialog`.
- Avatars (`EntityAvatar`, `AccountMenu`) are always seeded by the entity's id, never its name: they stay stable across renames and unique per entity.
- Texts: every text a person reads is translated (see below); none is written in a component.

## Texts and translations

Every text people read (titles, labels, buttons, descriptions, placeholders, `aria-label`s, toasts, empty states, errors the client writes) comes from messages, never from a literal in a component. The account picks its language in Account › Appearance; English is the default and the fallback.

```
web/src/translations/
  en.ts      export const en = { <feature>: { … } }: the source, every text of the app
  fr.ts      export const fr: Translation<typeof en> = { … }: may leave texts out (they show in English)
  index.ts   export const useMessages = createMessagesHook({ en, fr })
web/test/translations.test.ts   expect(untranslated(en, fr)).toEqual([]): French stays complete
```

- `const t = useMessages();` then `t.drive.trash.empty`, `t.common.cancel`. Messages are grouped by feature, like `features/`.
- A text with values is a function: `itemCount: (count: number) => (count === 1 ? '1 item' : `${count} items`)`. Never build sentences by concatenating messages: word order differs between languages.
- Where a text is used decides where it lives: an app's own texts in the app (`web/src/translations`); texts several apps share in `@ismou-workspace/translations` (`common` for everyday words, `ui` for the design system's, plus the platform's vocabulary: entities, permissions, access levels, activity). Packages read theirs with `useSharedMessages()`.
- Dates, numbers and sizes format in the language spoken (`useLocale()` with `Intl`), never in a fixed one.
- Constants of texts become hooks or take `t`: module-level arrays of labels can't follow the language.
- Tests find elements by their English texts: tests render in English unless they say otherwise.
