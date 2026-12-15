import { loginSchema, registerSchema } from "./auth.validator";

describe("auth validators", () => {
  it("accepts valid customer registration", () => {
    const result = registerSchema.parse({
      name: "Alex Morgan",
      email: "ALEX@example.com",
      password: "StrongPassword123",
    });

    expect(result.email).toBe("alex@example.com");
  });

  it("rejects weak password registration", () => {
    expect(() =>
      registerSchema.parse({
        name: "Alex",
        email: "alex@example.com",
        password: "short",
      }),
    ).toThrow();
  });

  it("normalizes login email", () => {
    const result = loginSchema.parse({
      email: " USER@example.COM ",
      password: "password",
    });

    expect(result.email).toBe("user@example.com");
  });
});
