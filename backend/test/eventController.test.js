require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const os = require("os");
const app = require("../src/app");

const User = require("../src/Model/User");
const Event = require("../src/Model/Event");

let adminToken;
let userToken;

beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        runtimeAdapters: { os }
    });
}, 15000);

beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});

    // Create admin
    const admin = await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: "password123",
        role: "admin"
    });

    // Create normal user
    await User.create({
        name: "Normal User",
        email: "user@example.com",
        password: "password123",
        role: "user"
    });

    // Generate tokens
    const jwt = require("jsonwebtoken");

    adminToken = jwt.sign(
        { id: admin._id, role: admin.role },
        process.env.JWT_SECRET
    );

    const user = await User.findOne({ email: "user@example.com" });

    userToken = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET
    );
});

afterAll(async () => {
    await mongoose.disconnect();
}, 15000);

describe("POST /api/events", () => {

    const eventData = {
        eventCode: "EVT001",
        name: "Tech Conference 2027",
        venue: "Ahmedabad Convention Center",
        category: "conference",
        date: "2027-05-20T10:00:00.000Z",
        price: 500,
        totalSeats: 200
    };

    test("should create event successfully for admin", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.eventCode).toBe("EVT001");
        expect(response.body.data.availableSeats).toBe(200);
    });

    test("should reject event creation without authentication", async () => {
        const response = await request(app)
            .post("/api/events")
            .send(eventData);

        expect(response.statusCode).toBe(401);
    });

    test("should reject event creation by normal user", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${userToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(403);
    });

    test("should reject missing required fields", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Tech Conference 2027"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject duplicate event code", async () => {
        await Event.create({
            ...eventData,
            availableSeats: eventData.totalSeats
        });

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(409);
    });

    test("should reject negative ticket price", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: "EVT002",
                price: -100
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject past event date", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: "EVT003",
                date: "2020-01-01T10:00:00.000Z"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject zero or negative total seats", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: "EVT004",
                totalSeats: 0
            });

        expect(response.statusCode).toBe(400);
    });
});

describe("GET /api/events", () => {

    beforeEach(async () => {
        await Event.create([
            {
                eventCode: "EVT001",
                name: "Tech Conference",
                venue: "Ahmedabad",
                category: "conference",
                date: new Date(Date.now() + 86400000),
                price: 500,
                totalSeats: 200,
                availableSeats: 200
            },
            {
                eventCode: "EVT002",
                name: "Music Concert",
                venue: "Surat",
                category: "concert",
                date: new Date(Date.now() + 172800000),
                price: 1000,
                totalSeats: 300,
                availableSeats: 300
            },
            {
                eventCode: "EVT003",
                name: "Past Event",
                venue: "Ahmedabad",
                category: "conference",
                date: new Date(Date.now() - 86400000),
                price: 300,
                totalSeats: 100,
                availableSeats: 0
            }
        ]);
    });

    test("should return all upcoming events", async () => {
        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(2);
        expect(response.body.data).toHaveLength(2);
    });

    test("should not return past events", async () => {
        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${userToken}`);

        const eventCodes = response.body.data.map(
            event => event.eventCode
        );

        expect(eventCodes).not.toContain("EVT003");
    });

    test("should return empty array when no upcoming events exist", async () => {
        await Event.deleteMany({});

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.count).toBe(0);
    });

    test("should reject request without authentication", async () => {
        const response = await request(app)
            .get("/api/events");

        expect(response.statusCode).toBe(401);
    });
});

describe("GET /api/events/search", () => {

    beforeEach(async () => {
        await Event.create([
            {
                eventCode: "EVT101",
                name: "Tech Conference",
                venue: "Ahmedabad",
                category: "conference",
                date: new Date(Date.now() + 86400000),
                price: 500,
                totalSeats: 200,
                availableSeats: 200
            },
            {
                eventCode: "EVT102",
                name: "Music Concert",
                venue: "Surat",
                category: "concert",
                date: new Date(Date.now() + 172800000),
                price: 1000,
                totalSeats: 300,
                availableSeats: 300
            },
            {
                eventCode: "EVT103",
                name: "Sports Event",
                venue: "Ahmedabad",
                category: "sports",
                date: new Date(Date.now() + 259200000),
                price: 300,
                totalSeats: 100,
                availableSeats: 100
            }
        ]);
    });

    test("should search events by name", async () => {
        const response = await request(app)
            .get("/api/events/search?name=Music")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].name).toBe("Music Concert");
    });

    test("should search events by venue", async () => {
        const response = await request(app)
            .get("/api/events/search?venue=Ahmedabad")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(2);
    });

    test("should search events by category", async () => {
        const response = await request(app)
            .get("/api/events/search?category=conference")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(1);
    });

    test("should search events by date range", async () => {
          const startDate = new Date(Date.now() + 80000000).toISOString();
    const endDate = new Date(Date.now() + 90000000).toISOString();


        const response = await request(app)
            .get(`/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(1);
    });

    test("should search events by price range", async () => {
        const response = await request(app)
            .get("/api/events/search?minPrice=200&maxPrice=600")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(2);
    });

    test("should combine multiple search filters", async () => {
        const response = await request(app)
            .get("/api/events/search?venue=Ahmedabad&category=sports")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].eventCode).toBe("EVT103");
    });

    test("should return empty array when no events match", async () => {
        const response = await request(app)
            .get("/api/events/search?name=NoMatchingEvent")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.count).toBe(0);
    });

    test("should reject search without authentication", async () => {
        const response = await request(app)
            .get("/api/events/search?name=Music");

        expect(response.statusCode).toBe(401);
    });
});