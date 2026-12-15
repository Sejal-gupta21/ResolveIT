import { z } from "zod";

export const preferencesSchema = z.object({
  emailNotifications: z.boolean(),
  desktopNotifications: z.boolean(),
});

