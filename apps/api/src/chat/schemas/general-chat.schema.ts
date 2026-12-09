
import { z } from 'zod';

export const GeneralChatSchema = z.object({
  answer: z.string().min(1),
});

export type GeneralChatResponse = z.infer<
  typeof GeneralChatSchema
>;
