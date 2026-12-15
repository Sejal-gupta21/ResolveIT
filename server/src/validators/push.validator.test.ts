import { pushSubscriptionSchema } from "./push.validator";

describe("push subscription validation", () => {
  it("accepts HTTPS push subscriptions", () => {
    expect(() =>
      pushSubscriptionSchema.parse({
        endpoint: "https://push.example.test/subscription",
        expirationTime: null,
        keys: {
          p256dh: "test-p256dh",
          auth: "test-auth",
        },
      }),
    ).not.toThrow();
  });

  it("rejects non-HTTPS push endpoints", () => {
    expect(() =>
      pushSubscriptionSchema.parse({
        endpoint: "http://push.example.test/subscription",
        keys: {
          p256dh: "test-p256dh",
          auth: "test-auth",
        },
      }),
    ).toThrow();
  });
});
