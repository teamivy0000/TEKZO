import { z } from 'zod';

/**
 * Called once after a user registers in Firebase Auth on the client.
 * NOTE: there is intentionally NO role field. New self-registered accounts always become
 * the admin (owner) of a brand-new business. Other roles are granted by backend flows only.
 */
export const bootstrapSchema = z.object({
  displayName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters').max(100),
  city: z.string().trim().min(2).max(60).default('Hyderabad'),
  state: z.string().trim().min(2).max(60).default('Telangana'),
});

export type BootstrapInput = z.infer<typeof bootstrapSchema>;
