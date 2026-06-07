import {NextRequest, NextResponse} from "next/server";
import {authenticate} from "@/lib/authenticate";
import {prisma} from "@/lib/db";
import {Conversation} from "@/lib/generated/prisma/client";
import {conversationMessageSchema} from "@/schema/conversationSchema";
import {ZodErrors} from "@/lib/errors";

export async function GET(request: NextRequest) {
    const tokenPayload = await authenticate(request);

    const existing_user = await prisma.user.findFirst({
        where: {
            id: tokenPayload.user_id
        }
    });

    if (!existing_user) {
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

    const conversations = await prisma.conversation.findMany({
        where: {
            userId: existing_user.id
        }
    })

    return NextResponse.json({ data: conversations, success: true, message: "conversations retrieved successfully" }, { status: 200 })
}

export async function POST(request: NextRequest) {
    const tokenPayload = await authenticate(request);
    const payload = await request.json()

    let conversation: Conversation;

    const existing_user = await prisma.user.findFirst({
        where: {
            id: tokenPayload.user_id
        }
    });

    if (!existing_user) {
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

    const parse_response = conversationMessageSchema.safeParse(payload)

    if (!parse_response.success) {
        const error = ZodErrors(parse_response.error);
        return NextResponse.json({
                error: error,
                success: false,
                message: "please provide the message"
            },
            {
                status: 400
            })
    }

    // Create new conversation or use existing one from payload if provided
    if (parse_response.data.conversationId) {
        const existing_conversation = await prisma.conversation.findFirst({
            where: {
                id: parse_response.data.conversationId
            }
        })

        if (!existing_conversation) {
            return NextResponse.json(
                {
                    error: {},
                    success: false,
                    message: "Conversation not found."
                },
                {
                    status: 404
                }
            )
        }
        conversation = existing_conversation;
    } else {
        conversation = await prisma.conversation.create({
            data: {
                userId: existing_user.id
            }
        })
    }

    // using the created conversation add the message to the conversationMessage table
    const message =  await prisma.conversationMessage.create({
        data: {
            conversationId: conversation.id,
            userId: existing_user.id,
            message: parse_response.data.message,
            role: "user",
        }
    })

    return NextResponse.json(
        {
            success: true,
            message: "Message sent successfully.",
            data: message,
        },
        { status: 201 }
    );
}
