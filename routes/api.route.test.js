import Fastify from "fastify";
import {apiRoutes} from "./api.route.js";
import jwt from "jsonwebtoken";

describe("GET /api/products", () => {
    afterEach(() => {
        jest.restoreAllMocks()
    })

    it("responds with 401", async () => {
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            json: async () => ({ data: [] }),
        })
        const app = Fastify()
        app.register(apiRoutes)

        const response = await app.inject({ method: "GET", url: "/api/products" })

        expect(response.statusCode).toBe(401)
        expect(fetch).not.toHaveBeenCalled()

        await app.close()
    })

    it("responds with 200", async () => {
        const payload = { login: "ivan" }
        const secret = "secret"
        const now = Math.floor(Date.now() / 1000)
        const token = jwt.sign({...payload, iat: now, exp: now + 15 * 60}, secret)
        process.env.JWT_SECRET = secret
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            json: async () => ({ data: [] }),
        })
        const app = Fastify()
        app.register(apiRoutes)

        const response = await app.inject({ method: "GET", url: "/api/products" , headers: { Authorization: `Bearer ${token}` }})

        expect(response.statusCode).toBe(200)
        expect(fetch).toHaveBeenCalled()

        await app.close()
    })


})
