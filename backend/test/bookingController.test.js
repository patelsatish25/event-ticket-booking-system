
require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const os = require("os");

const app = require("../src/app");
const User = require("../src/Model/User");
const Event = require("../src/Model/Event");
const Booking = require("../src/Model/Booking");

describe("POST /api/events/:id/book", () => {

    let user;
    let userToken;
    let event;

    beforeAll(async () => {
        await mongoose.connect(process.env.TEST_MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            runtimeAdapters: { os }
        });
    }, 15000);

    beforeEach(async () => {
        await Booking.deleteMany({});
        await Event.deleteMany({});
        await User.deleteMany({});

        user = await User.create({
            name: "Test User",
            email: "bookingtest@example.com",
            password: "password123",
            role: "user"
        });

        userToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );

        event = await Event.create({
            eventCode: "EVT401",
            name: "Music Concert",
            venue: "Ahmedabad",
            category: "concert",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 200
        });
    });

    afterAll(async () => {
        await mongoose.disconnect();
    }, 15000);

    test("should book tickets successfully", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.tickets).toBe(2);
        expect(response.body.data.totalPrice).toBe(1000);
        expect(response.body.data.status).toBe("confirmed");

        const updatedEvent = await Event.findById(event._id);
        expect(updatedEvent.availableSeats).toBe(198);

        const booking = await Booking.findOne({
            event: event._id,
            user: user._id
        });

        expect(booking).not.toBeNull();
    });

    test("should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(401);
    });

    test("should return 400 when tickets are missing", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({});

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when tickets are zero", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 0 });

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when tickets are negative", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: -2 });

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when tickets are not an integer", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 1.5 });

        expect(response.statusCode).toBe(400);
    });

    test("should return 409 when requested tickets exceed available seats", async () => {
        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 201 });

        expect(response.statusCode).toBe(409);

        const updatedEvent = await Event.findById(event._id);
        expect(updatedEvent.availableSeats).toBe(200);
    });

    test("should return 404 when event does not exist", async () => {
        const invalidId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .post(`/api/events/${invalidId}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(404);
    });

    test("should return 400 when event ID is invalid", async () => {
        const response = await request(app)
            .post("/api/events/invalid-id/book")
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when event date is in the past", async () => {
        event.date = new Date(Date.now() - 86400000);
        await event.save();

        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(400);
    });

});
