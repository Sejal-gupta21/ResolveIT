import {
  createTicketSchema,
  ticketListSchema,
  updateTicketStatusSchema,
} from "./ticket.validator";

describe("ticket validators", () => {
  it("accepts a valid ticket", () => {
    const result = createTicketSchema.parse({
      subject: "Cannot access account",
      description: "The account login page does not accept my credentials.",
      categoryId: "507f1f77bcf86cd799439011",
    });

    expect(result.priority).toBeUndefined();
  });

  it("rejects invalid category IDs", () => {
    expect(() =>
      createTicketSchema.parse({
        subject: "Cannot access account",
        description: "The account login page does not accept my credentials.",
        categoryId: "invalid",
      }),
    ).toThrow();
  });

  it("defaults list pagination", () => {
    const result = ticketListSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
  });

  it("rejects invalid status transitions in request validation", () => {
    expect(() =>
      updateTicketStatusSchema.parse({ status: "INVALID" }),
    ).toThrow();
  });
});
