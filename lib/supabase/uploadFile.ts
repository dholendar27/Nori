import { createClient } from "@supabase/supabase-js";

// Map common file extensions to MIME types
const MIME_TYPES: Record<string, string> = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    txt: "text/plain",
};

function getMimeType(fileType: string, filePath: string): string {
    // If file type is provided and valid, use it
    if (fileType && fileType.includes("/")) {
        return fileType;
    }

    // Extract extension from file path
    const extension = filePath.split(".").pop()?.toLowerCase();
    if (extension && MIME_TYPES[extension]) {
        return MIME_TYPES[extension];
    }

    // Default fallback
    return fileType || "application/octet-stream";
}

export async function uploadFile(fileBuffer: Buffer, path: string, type: string) {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    // Convert Node.js Buffer to standard Web Uint8Array to prevent fetch serialization corruption
    const uint8Array = new Uint8Array(fileBuffer);

    // Determine correct MIME type
    const contentType = getMimeType(type, path);

    const { data, error } = await supabase
        .storage
        .from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME!)
        .upload(path, uint8Array, {
            contentType: contentType,
            cacheControl: "3600", // 1 hour cache
            upsert: true,
        });

    if (error) {
        throw Error(error.message);
    }

    return data;
}
