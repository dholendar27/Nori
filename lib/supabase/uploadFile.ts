import { createClient } from "@supabase/supabase-js";


export async function uploadFile(fileBuffer: Buffer, path: string, type: string) {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    // Convert Node.js Buffer to standard Web Uint8Array to prevent fetch serialization corruption
    const uint8Array = new Uint8Array(fileBuffer);

    const { data, error } = await supabase
        .storage
        .from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME!)
        .upload(path, uint8Array, {
            contentType: type,
            upsert: true,
        });

    if (error) {
        throw Error(error.message);
    }

    return data;
}
