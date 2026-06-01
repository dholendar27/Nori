import {NextRequest, NextResponse} from "next/server"
import {authenticate} from "@/lib/authenticate";
import {JwtPayload} from "jsonwebtoken";
import {prisma} from "@/lib/db";
import {deleteFile} from "@/lib/supabase/deleteFile";
import {delete_embeddings} from "@/lib/pinecone";

export async function GET(request: NextRequest, {params}: {params: Promise<{id: string}>}){
    try {
        const {id} = await params;
        const payload: JwtPayload = authenticate(request);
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

        const file = await prisma.file.findFirst({
            where: {
                id: id,
                user_id: user.id,
            },
        });

        if (!file) {
            return NextResponse.json(
                {
                    success: false,
                    message: "File not found",
                },
                {status: 404}
            );
        }

        return NextResponse.json(
            {
                data: file,
                success: true,
                message: "File fetched successfully",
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


export async function DELETE(request: NextRequest, {params}: {params: Promise<{id: string}>}){
    try {
        const {id} = await params;
        const payload: JwtPayload = authenticate(request);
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



        const dbFile = await prisma.file.findFirst({
            where: {
                id: id,
                user_id: user.id,
            },
        });

        if (!dbFile) {
            return NextResponse.json(
                {
                    success: false,
                    message: "File not found",
                },
                {status: 404}
            );
        }

        await deleteFile(dbFile.raw_file_path);
        await delete_embeddings(user.id, dbFile.file_hash)
        const deletedFile = await prisma.file.delete({
            where: {
                id: id,
            },
        });

        return NextResponse.json(
            {
                data: deletedFile,
                success: true,
                message: "File deleted successfully",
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