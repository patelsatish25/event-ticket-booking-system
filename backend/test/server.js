const server = require("../src/server");

describe("HTTP Server Testing", () => {

    test("should create HTTP server", () => {
        expect(server).toBeDefined();
    });

    test("should start listening", () => {
        expect(server.listening).toBe(true);
    });

    test("should use HTTP server instance", () => {
        expect(typeof server.listen).toBe("function");
        expect(typeof server.close).toBe("function");
    });

    afterAll((done) => {
        server.close(done);
    });

});