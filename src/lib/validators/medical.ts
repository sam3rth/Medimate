import { z } from "zod";

export const symptomMessageSchema = z.object({
  sessionId: z.string().uuid().optional(),
  symptoms: z.string().trim().min(3).max(4000)
});

export const reportIdSchema = z.string().uuid();
export const alertAcknowledgeSchema = z.object({ id: z.string().uuid() });
