import {z} from "zod";

export const extractionSchema = z.object({
    file_id: z.string().min(1, "Invalid file_id: value cannot be empty."),
})