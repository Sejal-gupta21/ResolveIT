import { Types } from "mongoose";

import { Comment } from "../models/Comment.model";
import { Activity } from "../models/Activity.model";
import { createComment } from "./comment.service";
import { findAccessibleTicket } from "./ticket.service";
import { ApiError } from "../utils/ApiError";

jest.mock("../models/Comment.model", () => ({
  Comment: {
    create: jest.fn(),
  },
}));
jest.mock("../models/Activity.model", () => ({
  Activity: {
    create: jest.fn(),
  },
}));
jest.mock("./ticket.service", () => ({
  findAccessibleTicket: jest.fn(),
}));
jest.mock("./notification.service", () => ({
  createNotification: jest.fn(),
}));

describe("comment service", () => {
  it("prevents customers from creating internal comments", async () => {
    jest.mocked(findAccessibleTicket).mockResolvedValue({
      _id: new Types.ObjectId(),
      customerId: new Types.ObjectId(),
    } as never);

    await expect(
      createComment(
        "507f1f77bcf86cd799439011",
        {
          id: new Types.ObjectId(),
          role: "CUSTOMER",
        },
        { message: "Public message", isInternal: true },
      ),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("creates public comments for customers", async () => {
    const userId = new Types.ObjectId();
    const ticketId = new Types.ObjectId();
    jest.mocked(findAccessibleTicket).mockResolvedValue({
      _id: ticketId,
      ticketNumber: "RES-1001",
      customerId: userId,
    } as never);
    jest.mocked(Comment.create).mockResolvedValue({
      _id: new Types.ObjectId(),
      ticketId,
      authorId: userId,
      message: "Public message",
      isInternal: false,
    } as never);

    const comment = await createComment(
      ticketId.toString(),
      { id: userId, role: "CUSTOMER" },
      { message: "Public message", isInternal: false },
    );

    expect(comment.isInternal).toBe(false);
    expect(Activity.create).toHaveBeenCalled();
  });
});
