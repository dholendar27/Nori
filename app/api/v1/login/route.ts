import {NextRequest, NextResponse} from "next/server";
import {userLoginSchema} from "@/schema/userSchema";
import {ZodErrors} from "@/lib/errors";
import {prisma} from "@/lib/db";
import {comparePassword} from "@/lib/hash";
import {generateTokens} from "@/lib/token";

export async function POST(request: NextRequest) {
    const userPayload = await request.json();
    const parse_response = userLoginSchema.safeParse(userPayload);

    if (!parse_response.success) {
        const errorMessage = ZodErrors(parse_response.error)
        return NextResponse.json({error:errorMessage, success: false, message: "internal server error"}, {status: 400})

    }

    // check if user exist
    const existing_user = await prisma.user.findFirst({
        where: {
            email: parse_response.data.email
        }
    })

    if (!existing_user) {
        return NextResponse.json(
            {
                error: "",
                success: false,
                message: "Email or password is incorrect"
            },
            { status: 401 }
        );
    }

    // check if password matches
    const isPasswordMatched = await comparePassword(
        parse_response.data.password,
        existing_user.password_hash
    );

    if (!isPasswordMatched) {
        return NextResponse.json(
            {
                error: "",
                success: false,
                message: "Email or password is incorrect"
            },
            { status: 401 }
        );
    }

    // generate tokens
    const tokens = generateTokens(existing_user.email, existing_user.id);

    return NextResponse.json({data: tokens, success: true, message: "login successful"}, {status: 200})
}