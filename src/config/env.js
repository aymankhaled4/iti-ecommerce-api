import dotenv from "dotenv";
dotenv.config();

const requiredVars = [
    "JWT_SECRET",
    "EMAIL_USER",
    "EMAIL_PASS"
];

for (const var_ of requiredVars) {
    if (!process.env[var_]) {
        throw new Error(`Missing required environment variable: ${var_}`);
    }
}

export const ENV = {
    JWT_SECRET: process.env.JWT_SECRET,
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS: process.env.EMAIL_PASS,
};