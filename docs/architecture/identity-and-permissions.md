# Identity and permissions

- The person entity is **Account** (`{ id, email, name }`). Code never says "user"; only translations display "User".
- Two kinds of permissions, both OAuth scopes:
  - **core permissions** `<namespace>[:<resource>]:<action>` (`packages/contracts/src/permissions.ts`): `account:*`, `directory:read`, and `admin:*`, which administer the platform and are **never delegable** to apps (a manifest cannot even request them);
  - **type permissions** `<type>:<permission>` (`calendar.event:write`), declared by entity types (see [Entities](entities/README.md)).
- No roles. Every account holds every delegable core permission and every type permission over its own entities; only administration is granted, account by account: the first registered account receives every `admin:*` permission, and holders of `admin:accounts:write` edit the grants of _other_ accounts (nobody edits their own); the last holder can't delete its own account.
- Permission labels are neutral ("View contacts", not "View your contacts"): the same words serve the admin, the consent screen and the share dialog.
- Each account manages itself from the core Account interface: name and email, password (changing it signs every other browser out), deletion (password required; it drops its browser sessions and every OIDC session, grant and token issued for it, then tells every enrolled app: see [Account deletion](account-deletion.md)).
- An app receives `requested ∩ declared in its manifest ∩ held by the account`, once the account consented (see [Consent](authentication.md#consent)).

## Sharing and the directory

Permissions say what an **app** may do for an account; **sharing** says which **entities** of other accounts that account reaches. Both live in the core, for every entity type alike: see [Entities › Sharing](entities/permissions-and-sharing.md#sharing). Apps store no share.

- **Directory**: the core's `GET /api/directory/accounts` (`?search=` or `?ids=`) returns identities only and requires `directory:read`; called with a bearer token, the token's scope must hold it too. Web clients reach it through the relay to pick whom to share with.
