import {z} from "zod";

export const conversationMessageSchema = z.object({
    message: z
        .string()
        .trim()
        .min(1, "Please enter a message")
        .max(2000, "Message must be less than 2000 characters"),
    conversationId: z.uuid().optional(),
});