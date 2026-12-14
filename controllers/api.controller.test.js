import {apiHandler} from "./api.controller.js";

describe("apiHandler", () => {
    afterEach(() => {
        jest.restoreAllMocks()
    })

    it("calls the external API with page and limit and returns its data", async () => {
        process.env.API_BASE_URL = "http://test"
        const fakeData = { data: [] }
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            json: async () => fakeData,
        })

        const result = await apiHandler({ query: { page: 2, limit: 3 } }, {})

        expect(fetch).toHaveBeenCalledWith("http://test/api/products?page=2&limit=3")
        expect(result).toEqual(fakeData)
    })

    it("responds with 502", async () => {
        process.env.API_BASE_URL = "http://test"
        jest.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: false,
            status: 500,
        })
        const reply = { code: jest.fn(), send: jest.fn() }

        await apiHandler({ query: { page: 2, limit: 3 } }, reply)

        expect(fetch).toHaveBeenCalledWith("http://test/api/products?page=2&limit=3")
        expect(reply.code).toHaveBeenCalledWith(502)
        expect(reply.send).toHaveBeenCalledWith({ error: 500 })
    })
})
