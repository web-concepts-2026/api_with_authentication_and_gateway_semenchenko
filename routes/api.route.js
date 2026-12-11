import { authHook } from "../middleware/auth.middleware.js";
import { apiHandler } from "../controllers/api.controller.js";
import {apiSchema} from "../schema/api.schema.js";

export async function apiRoutes(fastify) {
    fastify.get('/api/products', { onRequest: authHook, schema: apiSchema}, apiHandler)
}
