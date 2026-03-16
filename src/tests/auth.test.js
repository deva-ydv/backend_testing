const request = require("supertest");
const app = require("../app");

const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

jest.mock("../models/userModel");
jest.mock("bcrypt");
jest.mock("jsonwebtoken");

describe("Auth API Tests", () => {

  test("POST /api/register - missing fields", async () => {

    const res = await request(app)
      .post("/api/register")
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("all fields are required");

  });

  test("POST /api/register - user already exists", async () => {

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({ _id: "123" })
    });

    const res = await request(app)
      .post("/api/register")
      .send({
        name: "dev",
        email: "dev@test.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("user already exists");

  });

  test("POST /api/register - success", async () => {

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });

    bcrypt.hash.mockResolvedValue("hashedpass");

    User.create.mockResolvedValue({
      _id: "1",
      username: "dev",
      email: "dev@test.com"
    });

    const res = await request(app)
      .post("/api/register")
      .send({
        name: "dev",
        email: "dev@test.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("user registered successfully");

  });

  test("POST /api/login - user not found", async () => {

    User.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/login")
      .send({
        email: "test@test.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("invalid credentials");

  });

  test("POST /api/login - wrong password", async () => {

    User.findOne.mockResolvedValue({
      _id: "1",
      username: "dev",
      email: "test@test.com",
      password: "hashedpass"
    });

    bcrypt.compare.mockResolvedValue(false);

    const res = await request(app)
      .post("/api/login")
      .send({
        email: "test@test.com",
        password: "wrongpass"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("invalid credentials");

  });

  test("POST /api/login - success", async () => {

    User.findOne.mockResolvedValue({
      _id: "1",
      username: "dev",
      email: "test@test.com",
      password: "hashedpass"
    });

    bcrypt.compare.mockResolvedValue(true);

    jwt.sign.mockReturnValue("fake-token");

    const res = await request(app)
      .post("/api/login")
      .send({
        email: "test@test.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBe("fake-token");

  });

});



