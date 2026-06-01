import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db";
import { authenticate } from "@/lib/authenticate";
import crypto from 'crypto';
import { uploadFile } from "@/lib/supabase/uploadFile";
import {fileUploadSchema} from "@/schema/fileSchema";
import {documentQueue} from "@/lib/redis_queue";


export async function GET(request: NextRequest) {
    try {
        const payload = authenticate(request)
        const user = await prisma.user.findFirst({
            where: {
                id: payload.user_id
            }
        })

        if (!user) {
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
        const searchParams = request.nextUrl.searchParams;
        const page = searchParams.get("page")
        const limit = searchParams.get("limit")
        const skip = (Number(page) - 1) * Number(limit)
        const files = await prisma.file.findMany({
            where: {
                user_id: user.id
            },
            skip: skip,
            take: Number(limit)
        })

        return NextResponse.json({ data: files, success: true, message: "files retrieved successfully" }, { status: 200 })
    }
    catch (err) {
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

export async function POST(request: NextRequest) {
    try {


        const payload = authenticate(request)
        const user = await prisma.user.findFirst({
            where: {
                id: payload.user_id
            }
        })

        if (!user) {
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

        const formData = await request.formData();
        const file = formData.get("file") as File

        if (!file) {
            return NextResponse.json({ message: "No file uploaded", success: false }, { status: 401 })
        }

        const parse_response = fileUploadSchema.safeParse(file)
        if (!parse_response.success) {
            return NextResponse.json(
                {
                    error: {},
                    success: false,
                    message: "Unsupported file format. Please use .pdf, .docx, or .txt"
                },
                {
                    status: 401
                }
            )
        }

        const filename: string = file.name
        const filesize: number = file.size
        const buffer = Buffer.from(await file.arrayBuffer());
        const hash = crypto.createHash('sha256').update(buffer).digest('hex');

        // check if file already exist using the hash
        const existing_file = await prisma.file.findFirst({
            where: {
                file_hash: hash,
                user_id: user.id
            }
        })

        if (existing_file) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'File already exists',
                },
                { status: 409 }
            );
        }
        const fileUploadedData = await uploadFile(buffer, `${user.id}/${filename}`, file.type)
        const supabasePath = fileUploadedData?.path
        if (!supabasePath) {
            return NextResponse.json(
                {
                    success: false,
                    message: "File upload failed. Unable to retrieve storage path."
                },
                { status: 500 }
            )
        }

        const uploadedFile = await prisma.file.create({
            data: {
                name: filename.split(".")[0],
                file_type: file.type,
                file_hash: hash,
                raw_file_path: supabasePath,
                user_id: user.id,
                file_size: filesize
            }
        })

        await documentQueue.add("document_processing", {
            userId: uploadedFile.user_id,
            filePath: uploadedFile.raw_file_path,
            fileName: uploadedFile.name,
            fileId: uploadedFile.id,
            fileType: uploadedFile.file_type,
            fileHash: uploadedFile.file_hash
        })

        return NextResponse.json(
            {
                success: true,
                message: "File uploaded and saved successfully.",
                data: uploadedFile
            },
            { status: 201 }
        )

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
