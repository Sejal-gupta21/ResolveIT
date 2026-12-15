import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  MONGODB_URI: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(32).optional(),
  EMAIL_PROVIDER: z.enum(["none", "resend"]).default("none"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().optional(),
});

export type Environment = z.infer<typeof environmentSchema>;

export function getEnvironment(): Environment {
  const result = environmentSchema.safeParse(process.env);

  if (!result.success) {
    const messages = result.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(`Invalid environment configuration: ${messages.join("; ")}`);
  }

  if (
    result.data.NODE_ENV === "production" &&
    (!result.data.MONGODB_URI || !result.data.JWT_SECRET)
  ) {
    throw new Error(
      "Production requires MONGODB_URI and a JWT_SECRET of at least 32 characters",
    );
  }

  if (
    result.data.NODE_ENV === "production" &&
    (!result.data.CLIENT_ORIGIN ||
      !/^https:\/\//.test(result.data.CLIENT_ORIGIN) ||
      /localhost|127\.0\.0\.1/i.test(result.data.CLIENT_ORIGIN))
  ) {
    throw new Error(
      "Production requires an HTTPS CLIENT_ORIGIN without localhost or 127.0.0.1",
    );
  }

  if (
    result.data.NODE_ENV === "production" &&
    result.data.MONGODB_URI &&
    !/^mongodb\+srv:\/\//.test(result.data.MONGODB_URI)
  ) {
    throw new Error(
      "Production MONGODB_URI must use mongodb+srv:// for MongoDB Atlas",
    );
  }

  if (
    result.data.EMAIL_PROVIDER === "resend" &&
    (!result.data.RESEND_API_KEY || !result.data.EMAIL_FROM)
  ) {
    throw new Error(
      "EMAIL_PROVIDER=resend requires RESEND_API_KEY and EMAIL_FROM",
    );
  }

  const vapidValues = [
    result.data.VAPID_PUBLIC_KEY,
    result.data.VAPID_PRIVATE_KEY,
    result.data.VAPID_SUBJECT,
  ];
  if (vapidValues.some((value) => value) && vapidValues.some((value) => !value)) {
    throw new Error(
      "Web Push requires VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT together",
    );
  }

  return result.data;
}
