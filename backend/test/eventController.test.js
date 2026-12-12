require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const os = require("os");
const app = require("../src/app");

const User = require("../src/Model/User");
const Event = require("../src/Model/Event");
const Booking = require("../src/Model/Booking");

let adminToken;
let userToken;
let adminId;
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
    adminId= admin._id;
    // Create normal user
    await User.create({
        name: "Normal User",
        email: "user@example.com",
        password: "password123",
        role: "user",
        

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
        totalSeats: 200,
        createdBy:adminId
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
            availableSeats: eventData.totalSeats,
            createdBy: adminId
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
                availableSeats: 200,
                createdBy:adminId
            },
            {
                eventCode: "EVT002",
                name: "Music Concert",
                venue: "Surat",
                category: "concert",
                date: new Date(Date.now() + 172800000),
                price: 1000,
                totalSeats: 300,
                availableSeats: 300,
                createdBy:adminId
            },
            {
                eventCode: "EVT003",
                name: "Past Event",
                venue: "Ahmedabad",
                category: "conference",
                date: new Date(Date.now() - 86400000),
                price: 300,
                totalSeats: 100,
                availableSeats: 0,
                createdBy:adminId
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
                availableSeats: 200,
                 createdBy:adminId
            },
            {
                eventCode: "EVT102",
                name: "Music Concert",
                venue: "Surat",
                category: "concert",
                date: new Date(Date.now() + 172800000),
                price: 1000,
                totalSeats: 300,
                availableSeats: 300,
                 createdBy:adminId
            },
            {
                eventCode: "EVT103",
                name: "Sports Event",
                venue: "Ahmedabad",
                category: "sports",
                date: new Date(Date.now() + 259200000),
                price: 300,
                totalSeats: 100,
                availableSeats: 100,
                 createdBy:adminId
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

describe("PUT /api/events/:id", () => {

    let event;

    beforeEach(async () => {
        event = await Event.create({
            eventCode: "EVT201",
            name: "Old Event Name",
            venue: "Ahmedabad",
            category: "conference",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 200,
            createdBy:adminId
        });
    });

    test("should update event successfully when admin", async () => {
        const response = await request(app)
            .put(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Updated Event Name",
                venue: "Surat",
                price: 700
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe("Updated Event Name");
        expect(response.body.data.venue).toBe("Surat");
        expect(response.body.data.price).toBe(700);
    });

    test("should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .put(`/api/events/${event._id}`)
            .send({ name: "Updated Event" });

        expect(response.statusCode).toBe(401);
    });

    test("should return 403 when normal user tries to update event", async () => {
        const response = await request(app)
            .put(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ name: "Updated Event" });

        expect(response.statusCode).toBe(403);
    });

    test("should return 404 when event does not exist", async () => {
        const mongoose = require("mongoose");
        const invalidId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .put(`/api/events/${invalidId}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ name: "Updated Event" });

        expect(response.statusCode).toBe(404);
    });

    test("should return 400 when price is negative", async () => {
        const response = await request(app)
            .put(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ price: -100 });

        expect(response.statusCode).toBe(400);
    });

});

describe("DELETE /api/events/:id", () => {
let event;
let user;
    beforeEach(async () => {
    user = await User.create({
        name: "Test User",
        email: "bookingtest@example.com",
        password: "password123",
        role: "user"
    });

    event = await Event.create({
        eventCode: "EVT301",
        name: "Event To Delete",
        venue: "Ahmedabad",
        category: "conference",
        date: new Date(Date.now() + 86400000),
        price: 500,
        totalSeats: 200,
        availableSeats: 200,
        createdBy: adminId
    });
});

    // 1. Admin successfully deletes event
    test("should delete event successfully when admin", async () => {
        const response = await request(app)
            .delete(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const deletedEvent = await Event.findById(event._id);

        expect(deletedEvent).toBeNull();
    });

    // 2. Authentication required
    test("should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .delete(`/api/events/${event._id}`);

        expect(response.statusCode).toBe(401);
    });

    // 3. Only admin can delete event
    test("should return 403 when normal user tries to delete event", async () => {
        const response = await request(app)
            .delete(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(403);
    });

    // 4. Event does not exist
    test("should return 404 when event does not exist", async () => {
        const mongoose = require("mongoose");
        const invalidId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete(`/api/events/${invalidId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(404);
    });

    // 5. Invalid MongoDB ID
    test("should return 400 when event ID is invalid", async () => {
        const response = await request(app)
            .delete("/api/events/invalid-id")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(400);
    });

    // 6. Cancel related bookings before deleting event
    test("should cancel all confirmed bookings before deleting event", async () => {

        await Booking.create([
            {
                user: user._id,
                event: event._id,
                tickets: 2,
                totalPrice: 1000,
                status: "confirmed"
            },
            {
                user: user._id,
                event: event._id,
                tickets: 1,
                totalPrice: 500,
                status: "confirmed"
            }
        ]);

        const response = await request(app)
            .delete(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);

        // Check bookings are still available
        const bookings = await Booking.find({
            event: event._id
        });

        expect(bookings).toHaveLength(2);

        // All bookings should be cancelled
        expect(bookings.every(booking => booking.status === "cancelled")).toBe(true);

        // Event should be deleted
        const deletedEvent = await Event.findById(event._id);

        expect(deletedEvent).toBeNull();
    });

    // 7. Preserve already cancelled bookings
    test("should preserve already cancelled bookings when deleting event", async () => {

        await Booking.create([
            {
                user: user._id,
                event: event._id,
                tickets: 2,
                totalPrice: 1000,
                status: "cancelled"
            }
        ]);

        const response = await request(app)
            .delete(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);

        const bookings = await Booking.find({
            event: event._id
        });

        expect(bookings).toHaveLength(1);
        expect(bookings[0].status).toBe("cancelled");
    });

    // 8. Delete event when no bookings exist
    test("should delete event when no bookings exist", async () => {

        const response = await request(app)
            .delete(`/api/events/${event._id}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);

        const bookings = await Booking.find({
            event: event._id
        });

        expect(bookings).toHaveLength(0);
    });

});

describe("POST /api/events/:id/add-seats", () => {

    let event;

    beforeEach(async () => {
        event = await Event.create({
            eventCode: "EVT501",
            name: "Music Concert",
            venue: "Ahmedabad",
            category: "concert",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 150,
            createdBy: adminId
        });
    });

    // 1. Admin successfully adds seats
    test("should add seats successfully when admin", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data.totalSeats).toBe(250);
        expect(response.body.data.availableSeats).toBe(200);
    });

    // 2. Authentication required
    test("should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(401);
    });

    // 3. Only admin can add seats
    test("should return 403 when normal user tries to add seats", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(403);
    });

    // 4. Seats are required
    test("should return 400 when seats are missing", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({});

        expect(response.statusCode).toBe(400);
    });

    // 5. Seats must be positive
    test("should return 400 when seats are zero", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 0 });

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when seats are negative", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: -10 });

        expect(response.statusCode).toBe(400);
    });

    // 6. Seats must be an integer
    test("should return 400 when seats are not an integer", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 10.5 });

        expect(response.statusCode).toBe(400);
    });

    // 7. Event not found
    test("should return 404 when event does not exist", async () => {
        const mongoose = require("mongoose");
        const invalidId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .post(`/api/events/${invalidId}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(404);
    });

    // 8. Invalid MongoDB ID
    test("should return 400 when event ID is invalid", async () => {
        const response = await request(app)
            .post("/api/events/invalid-id/add-seats")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(400);
    });

});

