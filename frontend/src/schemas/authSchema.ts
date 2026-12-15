import * as z from "zod";

export const PASSWORD_LEAST_LENGTH = 4;

export const userSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
  roles: z.array(z.enum(["ROLE_USER", "ROLE_ADMIN"])),
});

export type User = z.infer<typeof userSchema>;

export const sessionSchema = userSchema.extend({ accessToken: z.string().min(1) });

export type Session = z.infer<typeof sessionSchema>;

export const credentialsSchema = z.object({ email: z.email(), password: z.string().min(1) });

export type Credentials = z.infer<typeof credentialsSchema>;

export const newAccountSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(PASSWORD_LEAST_LENGTH),
});

export type NewAccount = z.infer<typeof newAccountSchema>;

export const profileSchema = z.object({ name: z.string().trim().min(1) });

export type Profile = z.infer<typeof profileSchema>;
