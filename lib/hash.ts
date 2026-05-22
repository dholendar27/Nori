import bcrypt from "bcrypt"

const saltRounds = 10

export function hashPassword(plain_password: string): Promise<string> {
    return bcrypt.hash(plain_password, saltRounds)
}

export function comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword)
}