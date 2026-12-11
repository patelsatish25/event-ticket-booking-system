
require("dotenv").config();
const os = require("os");
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const User = require("../src/Model/User");
beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        runtimeAdapters: { os }
    });
}, 15000);


beforeEach(async () => {
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.disconnect();
}, 15000);

describe("Signup API Testing", () => {

    describe("POST /api/auth/signup", () => {

        test("should register user successfully", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Satish",
                    email: "satish@gmail.com",
                    password: "password123"
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.email).toBe("satish@gmail.com");
            expect(response.body.data.password).toBeUndefined();
        });

        test("should reject missing name", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    email: "satish@gmail.com",
                    password: "password123"
                });

            expect(response.status).toBe(400);
        });

        test("should reject missing email", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Satish",
                    password: "password123"
                });

            expect(response.status).toBe(400);
        });

        test("should reject missing password", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Satish",
                    email: "satish@gmail.com"
                });

            expect(response.status).toBe(400);
        });

        test("should reject duplicate email", async () => {
            await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Satish",
                    email: "satish@gmail.com",
                    password: "password123"
                });

            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Another User",
                    email: "satish@gmail.com",
                    password: "password123"
                });

            expect(response.status).toBe(409);
        });

    });
});

describe("POST /api/auth/login", () => {

    beforeEach(async () => {
        await User.create({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        });
    });

    test("should login user successfully", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
        expect(response.body.data.user.email).toBe("test@example.com");
        expect(response.body.data.user.password).toBeUndefined();
    });

    test("should reject missing email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                password: "password123"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject missing password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject invalid email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "wrong@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("should reject incorrect password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
    });
});
