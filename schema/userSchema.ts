import { z } from "zod";

export const userRegisterSchema = z.object({
    first_name: z
        .string()
        .min(1, "First name cannot be empty"),

    last_name: z
        .string()
        .min(1, "Last name cannot be empty")
        .optional(),

    email: z
            .email("Please enter a valid email address"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password cannot exceed 64 characters"),
});


export const userLoginSchema = z.object({
    email: z
        .email("Please enter a valid email address"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password cannot exceed 64 characters"),
})