import {NextRequest, NextResponse} from "next/server"
import {extractionSchema} from "@/schema/extraction";
import {authenticate} from "@/lib/authenticate";
import {prisma} from "@/lib/db";
import {ZodErrors} from "@/lib/errors";
import {documentQueue} from "@/lib/redis_queue";

export async function POST(request: NextRequest) {

    try {

        const tokenPayload = await authenticate(request)

        const exisiting_user = await prisma.user.findFirst({
            where: {
                id: tokenPayload.user_id
            }
        })

        if (!exisiting_user) {
            return NextResponse.json(
                {
                    error: {},
                    success: false,
                    message: "Unauthorized access. Invalid authentication token."
                },
                {
                    status: 401
                }
            )
        }

        const extractionPayload = await request.json()
        const parse_response = extractionSchema.safeParse(extractionPayload)

        if (!parse_response.success) {
            const errorMessage = ZodErrors(parse_response.error)
            return NextResponse.json({
                error: errorMessage,
                success: false,
                message: "internal server error"
            }, {status: 400})
        }

        const exisitng_file = await prisma.file.findFirst({
            where: {
                id: parse_response.data.file_id
            }
        })

        if (!exisitng_file) {
            return NextResponse.json(
                {
                    success: false,
                    error: "file not found",
                    message: `No file found with id '${parse_response.data.file_id}'.`
                },
                {status: 404}
            );
        }

        await documentQueue.add("document_processing", {
            userId: exisitng_file.user_id,
            filePath: exisitng_file.raw_file_path,
            fileName: exisitng_file.name,
            fileId: exisitng_file.id,
            fileType: exisitng_file.file_type,
            fileHash: exisitng_file.file_hash
        })

        return NextResponse.json(
            {
                success: true,
                message: "Document processing has been queued successfully.",
                fileId: exisitng_file.id,
            },
            {status: 200}
        );

    } catch (err) {
        return NextResponse.json(
            {
                success: false,
                message: err instanceof Error
                    ? err.message
                    : "Authentication failed."
            },
            {
                status: 401
            }
        );
    }
}