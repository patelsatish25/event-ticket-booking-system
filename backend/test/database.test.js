const mongoose = require("mongoose");
const connectDB = require("../src/config/database");

describe("MongoDB Connection Testing", () => {

    afterEach(async () => {
        await mongoose.disconnect();
    });

    test("should connect to MongoDB successfully", async () => {

        await connectDB();

        expect(mongoose.connection.readyState).toBe(1);

    });

    test("should use MongoDB database", async () => {

        await connectDB();

        expect(mongoose.connection.name)
            .toBe("event_ticket_booking");

    });

});