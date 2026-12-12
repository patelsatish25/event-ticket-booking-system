require("dotenv").config();
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const mongoose = require("mongoose");
const os = require("os");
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
describe("GET /api/users", () => {

    let masterAdminToken;
    let adminToken;
    let userToken;

    beforeAll(() => {

        masterAdminToken = jwt.sign(
            { id: "master123", role: "master_admin" },
            process.env.JWT_SECRET
        );

        adminToken = jwt.sign(
            { id: "admin123", role: "admin" },
            process.env.JWT_SECRET
        );

        userToken = jwt.sign(
            { id: "user123", role: "user" },
            process.env.JWT_SECRET
        );
    });

    test("Should return 401 if token is missing", async () => {

        const response = await request(app)
            .get("/api/users");

        expect(response.status).toBe(401);
    });

    test("Should return 403 if normal user accesses API", async () => {

        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(403);
    });

    test("Should return 403 if admin accesses API", async () => {

        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.status).toBe(403);
    });

    test("Should allow master admin to access API", async () => {

        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${masterAdminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
    });

});