import { loginSchema } from "../schema/auth.schema.js";
import { authHandler } from "../controllers/auth.controller.js";

export async function authRoutes(fastify) {
    fastify.post('/auth', { schema: loginSchema }, authHandler)
}
