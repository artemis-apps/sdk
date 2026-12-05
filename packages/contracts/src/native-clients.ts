import { z } from 'zod';
import { AppIdSchema } from './app-protocol.ts';
import { DelegablePermissionSchema } from './permissions.ts';

/**
 * Native clients: apps installed on a device (the Ismou mobile apps) signing accounts in with the
 * core's authorization server as public clients (RFC 8252). They keep no secret, provide no
 * entity and have no address: they only consume entities, through the core's API, with an
 * account's access token. An administrator enrolls one from its pasted manifest.
 */

/** The OpenID scope a native client asks for to keep a refresh token past the browser session. */
export const OFFLINE_ACCESS_SCOPE = 'offline_access';

/**
 * A redirect URI of a native client: a private-use URI scheme, reverse domain name of something
 * its publisher controls, then a single-slash path (RFC 8252 §7.1): `net.ismou.drive:/oauth`.
 */
export const NativeRedirectUriSchema = z
  .string()
  .max(200)
  .regex(
    /^[a-z][a-z0-9+-]*(\.[a-z0-9+-]+)+:\/(?!\/)[A-Za-z0-9._~/-]*$/,
    'Expected a private-use URI scheme (reverse domain name) and a single-slash path',
  );

/** Everything a core needs to enroll a native client: an administrator pastes it into the core. */
export const NativeClientManifestSchema = z.strictObject({
  kind: z.literal('native'),
  /** Its OAuth `client_id`: one id for apps and native clients alike. */
  id: AppIdSchema,
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(280).optional(),
  /**
   * The most it may ever ask an account for: core permissions and type permissions of types
   * the enrolled apps declare.
   */
  permissions: z.array(DelegablePermissionSchema).min(1),
  /** Where the authorization server sends the browser back to the device. */
  redirectUris: z.array(NativeRedirectUriSchema).min(1).max(8),
});

export type NativeClientManifest = z.infer<typeof NativeClientManifestSchema>;

/** An enrolled native client, as administrators see it. */
export const EnrolledNativeClientSchema = z.object({
  id: AppIdSchema,
  name: z.string(),
  description: z.string().nullable(),
  permissions: z.array(DelegablePermissionSchema),
  redirectUris: z.array(NativeRedirectUriSchema),
  enrolledAt: z.iso.datetime(),
  /** Ismou's own apps (the Android apps), which every core enrolls: it can't be revoked. */
  builtIn: z.boolean(),
});

export type EnrolledNativeClient = z.infer<typeof EnrolledNativeClientSchema>;

export const EnrolledNativeClientListSchema = z.object({
  clients: z.array(EnrolledNativeClientSchema),
});

export type EnrolledNativeClientList = z.infer<typeof EnrolledNativeClientListSchema>;

/** `POST CORE_API_PATHS.nativeClients`: the pasted manifest. */
export const NativeClientEnrollmentSchema = z.object({
  manifest: NativeClientManifestSchema,
});

export type NativeClientEnrollment = z.infer<typeof NativeClientEnrollmentSchema>;
