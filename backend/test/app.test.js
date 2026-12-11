

const app = require("../src/app");
const request = require('supertest');
describe("Express Application Testing", () => {

    test("should create an Express application", () => {
        expect(app).toBeDefined();
        expect(typeof app).toBe("function");
    });


    test("should have Express application methods", () => {
        expect(app.use).toBeDefined();
        expect(app.get).toBeDefined();
        expect(app.post).toBeDefined();
    });

    test("shoude test api work",async()=>{
        const response = await request(app).get('/test');
        expect(response.status).toBe(200)
        expect(response.body).toBe('app is work');

    })
    it('should return 404 when the API route is wrong', async () => {
    const response = await request(app).get('/wrong-route');

    expect(response.statusCode).toBe(404);
  });
// Invalid API
    test("should return 404 for invalid API", async () => {

        const response = await request(app).get("/wrong");

        expect(response.status).toBe(404);

        expect(response.body).toEqual({
            success: false,
            message: "API route not found"
        });
    });


    // Invalid HTTP method
    test("should return 404 for unsupported HTTP method", async () => {

        const response = await request(app).post("/test");

        expect(response.status).toBe(404);

    });

});