import { createClient } from "@supabase/supabase-js";

export async function deleteFile(filepath: string) {
    // Use the service_role key to bypass RLS on the server-side
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );
    await supabase.storage.from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME!).remove([filepath])

}
