import mongoose from "mongoose";

import { connectDatabase, disconnectDatabase } from "./database";

describe("database connection reuse", () => {
  afterEach(async () => {
    await disconnectDatabase();
    jest.restoreAllMocks();
  });

  it("reuses a connection for concurrent and subsequent requests", async () => {
    const connect = jest
      .spyOn(mongoose, "connect")
      .mockResolvedValue(mongoose);
    jest.spyOn(mongoose, "disconnect").mockResolvedValue(mongoose);

    await Promise.all([
      connectDatabase("mongodb://localhost/resolveit"),
      connectDatabase("mongodb://localhost/resolveit"),
    ]);
    await connectDatabase("mongodb://localhost/resolveit");

    expect(connect).toHaveBeenCalledTimes(1);
  });

  it("allows a later request to retry after a failed connection", async () => {
    const connect = jest
      .spyOn(mongoose, "connect")
      .mockRejectedValueOnce(new Error("temporary connection failure"))
      .mockResolvedValueOnce(mongoose);
    jest.spyOn(mongoose, "disconnect").mockResolvedValue(mongoose);

    await expect(
      connectDatabase("mongodb://localhost/resolveit"),
    ).rejects.toThrow("temporary connection failure");
    await connectDatabase("mongodb://localhost/resolveit");

    expect(connect).toHaveBeenCalledTimes(2);
  });
});
