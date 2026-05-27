import {createClient} from "@supabase/supabase-js";


export const downloadFile = async (filePath: string) => {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const { data, error } = await supabase
        .storage
        .from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET_NAME!)
        .download(filePath)

    if (error || !data) {
        throw new Error(`Failed to fetch file from Supabase: ${error?.message}`);
    }

    const arrayBuffer = await data.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer.toString("base64");

}


