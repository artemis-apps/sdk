import { z } from 'zod';

/** Body of every non-2xx JSON response across platform APIs. */
export const ApiErrorBodySchema = z.object({
  error: z.object({
    message: z.string(),
  }),
});

export type ApiErrorBody = z.infer<typeof ApiErrorBodySchema>;
