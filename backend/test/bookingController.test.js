
require("dotenv").config();

const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const os = require("os");

const app = require("../src/app");
const User = require("../src/Model/User");
const Event = require("../src/Model/Event");
const Booking = require("../src/Model/Booking");
beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        runtimeAdapters: { os }
    });
}, 15000);

afterAll(async () => {
    await mongoose.disconnect();
}, 15000);
describe("POST /api/events/:id/book", () => {

    let user;
    let userToken;
    let event;

    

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
        const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "password123",
    role: "admin"
});

        event = await Event.create({
            eventCode: "EVT401",
            name: "Music Concert",
            venue: "Ahmedabad",
            category: "concert",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 200,
            createdBy: admin._id
        });
    });

   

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



describe("GET /api/bookings/me", () => {

    let user;
    let userToken;
    let event;
    let anotherUser;

    beforeEach(async () => {
        await Booking.deleteMany({});
        await Event.deleteMany({});
        await User.deleteMany({});

        user = await User.create({
            name: "Test User",
            email: "testuser@example.com",
            password: "password123",
            role: "user"
        });

        anotherUser = await User.create({
            name: "Another User",
            email: "another@example.com",
            password: "password123",
            role: "user"
        });

        userToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );
const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "password123",
    role: "admin"
});
        event = await Event.create({
            eventCode: "EVT601",
            name: "Music Concert",
            venue: "Ahmedabad",
            category: "concert",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 200,
             createdBy: admin._id
        });
    });

    test("should return logged-in user's bookings", async () => {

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
                status: "cancelled"
            },
            {
                user: anotherUser._id,
                event: event._id,
                tickets: 3,
                totalPrice: 1500,
                status: "confirmed"
            }
        ]);

        const response = await request(app)
            .get("/api/bookings/me")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(2);

        expect(
            response.body.data.every(
                booking => booking.user.toString() === user._id.toString()
            )
        ).toBe(true);
    });

    test("should return empty array when user has no bookings", async () => {

        const response = await request(app)
            .get("/api/bookings/me")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(0);
    });

    test("should return 401 when user is not authenticated", async () => {

        const response = await request(app)
            .get("/api/bookings/me");

        expect(response.statusCode).toBe(401);
    });

});



describe("POST /api/bookings/:id/cancel", () => {

    let user;
    let anotherUser;
    let userToken;
    let anotherUserToken;
    let event;
    let booking;

    beforeEach(async () => {
        await Booking.deleteMany({});
        await Event.deleteMany({});
        await User.deleteMany({});

        user = await User.create({
            name: "Test User",
            email: "canceltest@example.com",
            password: "password123",
            role: "user"
        });

        anotherUser = await User.create({
            name: "Another User",
            email: "anothercancel@example.com",
            password: "password123",
            role: "user"
        });

        userToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );

        anotherUserToken = jwt.sign(
            { id: anotherUser._id, role: anotherUser.role },
            process.env.JWT_SECRET
        );
const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "password123",
    role: "admin"
});
        event = await Event.create({
            eventCode: "EVT701",
            name: "Music Concert",
            venue: "Ahmedabad",
            category: "concert",
            date: new Date(Date.now() + 86400000),
            price: 500,
            totalSeats: 200,
            availableSeats: 198,
             createdBy: admin._id
        });

        booking = await Booking.create({
            user: user._id,
            event: event._id,
            tickets: 2,
            totalPrice: 1000,
            status: "confirmed"
        });
    });

    test("should cancel booking successfully", async () => {
        const response = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const updatedBooking = await Booking.findById(booking._id);
        expect(updatedBooking.status).toBe("cancelled");

        const updatedEvent = await Event.findById(event._id);
        expect(updatedEvent.availableSeats).toBe(200);
    });

    test("should return 401 when user is not authenticated", async () => {
        const response = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`);

        expect(response.statusCode).toBe(401);
    });

    test("should return 403 when another user tries to cancel booking", async () => {
        const response = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`)
            .set("Authorization", `Bearer ${anotherUserToken}`);

        expect(response.statusCode).toBe(403);
    });

    test("should return 404 when booking does not exist", async () => {
        const invalidId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .post(`/api/bookings/${invalidId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(404);
    });

    test("should return 400 when booking ID is invalid", async () => {
        const response = await request(app)
            .post("/api/bookings/invalid-id/cancel")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when booking is already cancelled", async () => {
        booking.status = "cancelled";
        await booking.save();

        const response = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(400);
    });

    test("should return 400 when event date is in the past", async () => {
        event.date = new Date(Date.now() - 86400000);
        await event.save();

        const response = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(400);
    });

});
