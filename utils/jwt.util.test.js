import jwt from "jsonwebtoken";
import {signToken, verifyToken} from "./jwt.util.js";

describe('signToken', () => {
    it("puts login iat and exp (iat + 15 min) into the payload", () => {
        const payload = { login: "ivan" }
        const secret = "secret"
        const now = 1_200_670_670

        const token = signToken(payload, secret, now)
        const decoded = jwt.decode(token)

        expect(decoded).toEqual({
            login: "ivan",
            iat: now,
            exp: now + 15 * 60,
        })
    })
})

describe("verifyToken", () => {
    it("returns the payload for a valid token", () => {
        const payload = { login: "ivan" }
        const secret = "secret"
        const now = 1_200_670_670
        const token = jwt.sign({...payload, iat: now, exp: now + 15 * 60}, secret)

        const verified = verifyToken(token, secret, now + 14 * 60)

        expect(verified).toEqual({
            exp: now + 15 * 60,
            iat: now,
            login: "ivan"
        })
    })

    it("returns jwt expired", () => {
        const payload = { login: "ivan" }
        const secret = "secret"
        const now = 1_200_670_670
        const token = jwt.sign({...payload, iat: now, exp: now + 15 * 60}, secret)

        const verified = () => verifyToken(token, secret, now + 15 * 60)

        expect(verified).toThrow("jwt expired")
    })

    it("returns invalid signature", () => {
        const payload = { login: "ivan" }
        const secret = "secret"
        const now = 1_200_670_670
        const token = jwt.sign({...payload, iat: now, exp: now + 15 * 60}, secret)

        const verified = () => verifyToken(token, "smth", now + 15 * 60)

        expect(verified).toThrow("invalid signature")
    })

    it("returns jwt malformed", () => {
        const secret = "secret"
        const now = 1_200_670_670

        const verified = () => verifyToken("abc", secret, now + 15 * 60)

        expect(verified).toThrow("jwt malformed")
    })
})