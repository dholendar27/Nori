import type {ZodError} from "zod";

export function ZodErrors(errors: ZodError) {
    const errorMessage: Record<string, string> = {};

    for (const issue of errors.issues) {
        const path = issue.path.join(",");
        errorMessage[path] = issue.message;
    }

    return errorMessage
}