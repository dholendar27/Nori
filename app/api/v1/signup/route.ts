import {NextRequest, NextResponse} from "next/server";
import {userRegisterSchema} from "@/schema/userSchema";
import {ZodErrors} from "@/lib/errors";
import {prisma} from "@/lib/db";
import {hashPassword} from "@/lib/hash";

export async function POST(request: NextRequest) {
    const userPayload = await request.json();

    const parse_response = userRegisterSchema.safeParse(userPayload);

    if (!parse_response.success) {
        const errorMessage = ZodErrors(parse_response.error)
        return NextResponse.json({error:errorMessage, success: false, message: "internal server error"}, {status: 400})
    }

    // check if email exist
    const existing_user = await prisma.user.findFirst({
        where: {
            email: parse_response.data.email
        }
    })

    if (existing_user) {
        return NextResponse.json({error:"", success: false, message: "email already exist"}, {status: 409})
    }

    const hashed_password = await hashPassword(parse_response.data.password)
    const user = await prisma.user.create({
        data: {
            first_name: parse_response.data.first_name,
            last_name: parse_response.data.last_name,
            email: parse_response.data.email,
            password_hash: hashed_password
        }
    })

    return NextResponse.json({data: {"first_name": user.first_name, "last_name": user.last_name, "email": user.email}, message: 'user created successfully'}, {status: 201})
}