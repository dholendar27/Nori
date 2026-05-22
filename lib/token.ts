import JWT from "jsonwebtoken"

const access_token_secret: string = `${process.env.ACCESS_TOKEN_SECRET}`
const refresh_token_secret: string = `${process.env.REFRESH_TOKEN_SECRET}`

export function generateTokens(email: string, id: string,) {
    const payload = {
        email: email,
        user_id: id
    }

    const access_token = JWT.sign(payload, access_token_secret, {expiresIn: "1h"})
    const refresh_token = JWT.sign(payload, refresh_token_secret, {expiresIn: "7d"})
    return {access_token: access_token, refresh_token: refresh_token}
}