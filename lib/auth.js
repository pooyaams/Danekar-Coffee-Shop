import jwt from "jsonwebtoken";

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