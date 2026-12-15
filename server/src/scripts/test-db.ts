import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDatabase, disconnectDatabase } from "../config/database";
import { Category } from "../models/Category.model";
import { Ticket } from "../models/Ticket.model";
import { User } from "../models/User.model";

const command = process.argv[2];
const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    "TEST_MONGODB_URI/MONGODB_URI is required for integration database setup",
  );
}

const databaseName = uri
  .replace(/^mongodb(?:\+srv)?:\/\/[^/]+\//i, "")
  .split(/[/?]/)[0];
if (!databaseName.toLowerCase().endsWith("_test")) {
  throw new Error(
    "Integration test database name must end with '_test'. Refusing to modify a non-test database.",
  );
}

async function setup() {
  await connectDatabase(uri as string);

  if (command === "reset") {
    await mongoose.connection.db?.dropDatabase();
    console.log("Integration test database reset");
    return;
  }

  if (command !== "seed") {
    throw new Error("Test database command must be 'seed' or 'reset'");
  }

  await mongoose.connection.db?.dropDatabase();
  const passwordHash = await bcrypt.hash("Integration123!", 12);

  const [admin, agent, customer] = await Promise.all([
    User.create({
      name: "Integration Admin",
      email: "integration-admin@resolveit.test",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    }),
    User.create({
      name: "Integration Agent",
      email: "integration-agent@resolveit.test",
      passwordHash,
      role: "AGENT",
      isActive: true,
    }),
    User.create({
      name: "Integration Customer",
      email: "integration-customer@resolveit.test",
      passwordHash,
      role: "CUSTOMER",
      isActive: true,
    }),
  ]);

  const category = await Category.create({
    name: "Integration Category",
    description: "Isolated integration testing category",
    isActive: true,
  });

  await Ticket.create({
    ticketNumber: "RES-2001",
    subject: "Integration assigned ticket",
    description: "Deterministic integration ticket assigned to the test agent.",
    customerId: customer._id,
    assignedTo: agent._id,
    categoryId: category._id,
    priority: "MEDIUM",
    status: "OPEN",
  });

  console.log(
    `Integration database seeded: ${admin.email}, ${agent.email}, ${customer.email}`,
  );
}

setup()
  .catch((error: unknown) => {
    console.error("Integration database setup failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
