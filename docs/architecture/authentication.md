# Authentication

- **Core browser session**: opaque token in an HttpOnly cookie (`ismou_core_session`), stored hashed. Used by the core web client and to complete OAuth interactions (single sign-on).
- **Authorization server** (`oidc-provider`), issuer `<core>/oidc`: OAuth 2.1 with OpenID Connect, following the OAuth security best practice (RFC 9700):
  - clients are the enrolled apps, authenticating with `private_key_jwt` (ES256) only;
  - authorization code with PKCE S256 only; authorization requests are pushed (PAR, RFC 9126, required); the redirect URI is exact (`<app>/api/platform/callback`); the authorization response carries `iss` (RFC 9207);
  - refresh tokens rotate; access tokens are opaque, last 10 minutes and are accepted by the core only: no app ever receives another app's token;
  - `client_credentials` for an app's own calls to the core (storage, activity reports, manifest updates, a provider's `server` actions), with no account and no scope;
  - token exchange (RFC 8693) for [entity grants](entities/entity-grants.md): an account's access token the app holds, exchanged for one limited to one entity, which outlives the session;
  - discovery, JWKS, token revocation (RFC 7009), RP-initiated logout and back-channel logout;
  - scopes: `openid` + delegable permissions; the ID token carries the account's claims (`AccountClaims`). Permissions are the scopes of one resource server, the core's API (RFC 8707: the default `resource`, which apps never send), read from the app's manifest at each request: type permissions come with the apps, the library's static scopes couldn't hold them;
  - storage: a Drizzle adapter; clients are read from the apps registry.
- **App session** (`@ismou-workspace/app-server`, backend-for-frontend, stored in `app_sessions`): the app exchanges the code with `openid-client`, keeps tokens server-side and gives the browser an opaque HttpOnly cookie (`ismou_<appId>_session`). Account and permissions come from the ID token and granted scope, refreshed before expiry.
- **Calls to the core**: an app's server calls the core's API with `Authorization: Bearer`, either an account's access token (the relay: entities, entity types, directory, launcher) or its own `client_credentials` token (storage, activity reports, its manifest). `@ismou-workspace/app-server` gets, caches and renews both.
- **The relay**: web clients reach the core's API through their server, `/api/core/*` → the core's `/api/*`, for the entities, entity types, directory and launcher only. The server adds the session's access token and passes the request and the answer through: the browser never holds a core token, and the core needs no CORS.
- **Administrators in apps.** The ID token says whether the account administers the platform’s apps (`ismou_app_administrator`: it holds `admin:apps:write` in the core). It is no permission granted to the app (`admin:*` never is): the app lets such accounts change its own settings (`AppSessionState.administrator`, `platform.requireAdministrator`), the Google bridge’s client at Google for one. It follows the account at each refresh of the ID token.
- Cookies are per host, not per port: every cookie is named `ismou_<owner>_<purpose>` (`createHttpOnlyCookie`), the owner being `core` or the app id. On the web side, an app learns its state (`unenrolled`, `unauthenticated`, `authenticated`) as an `AppSessionState`.

## Consent

The core resolves every authorization interaction itself:

1. Without a core browser session, the browser signs in at `/sign-in` first, then comes back.
2. The **effective scope** is `requested ∩ the app's manifest permissions ∩ the account's permissions`.
3. If the account already consented to all of it for this app (`app_consents`), the interaction ends at once. Otherwise the browser lands on the **consent screen** (`/consent/:uid`, split screen like the sign-in): the app (icon, name, address) and the permissions it receives. Allowing grants all of them (all or nothing) and records the consent; denying sends `access_denied` back to the app.

Consent is asked again only when the effective scope holds a permission the account never consented to (an approved app update, a permission the account just received). When an account's permissions change, the core revokes its grants and tokens but keeps its consents: apps fail to refresh and silently sign in again with the new scope. Revoking an app drops the consents given to it.

## Sign-out

Signing out anywhere signs out everywhere. An app's sign-out goes through RP-initiated logout; the core web client's sign-out ends its browser session, then goes through the same end-session endpoint (`CORE_PROTOCOL_PATHS.endSession`), which ends on the sign-in page. The core ends its browser session and the OIDC session, then sends a logout token (OIDC Back-Channel Logout) to every app the browser signed in to: each app ends its sessions of that OIDC session (`sid`, kept with each app session). The endpoint is a form post from a server: it is exempt from the apps' CSRF check and authenticated by the logout token alone. Switching account is signing out, then in.
