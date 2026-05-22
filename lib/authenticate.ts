import {NextRequest} from "next/server";
import {verifyAccessToken} from "@/lib/token";


export function authenticate(request: NextRequest) {
    const authorization = request.headers.get("authorization");

    if (!authorization) {
        throw new Error("Authorization header is missing.");
    }

    if (!authorization.startsWith("Bearer ")) {
        throw new Error("Invalid authorization format.");
    }

    const token = authorization.split(" ")[1];

    if (!token) {
        throw new Error("Access token is missing.");
    }

    return verifyAccessToken(token);
}