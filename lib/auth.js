import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export function createToken(id, fullName, role) {
    return jwt.sign({
            userId: id.toString(),
            fullName,
            role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '7d',
        }
    )
}

export function verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
}

export async function hashPassword(password) {
    return await bcrypt.hash(password, 12);
}

export async function comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
}