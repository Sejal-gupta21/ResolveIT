import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDatabase, disconnectDatabase } from "../config/database";
import { Category } from "../models/Category.model";
import { Ticket } from "../models/Ticket.model";
import { User } from "../models/User.model";

async function reset() {
  const uri =
    process.env.MONGODB_URI ??
    "mongodb://127.0.0.1:27017/resolveit_e2e_test";
  if (!uri.endsWith("_test")) {
    throw new Error(
      "E2E MONGODB_URI must point to an isolated database ending in _test",
    );
  }

  await connectDatabase(uri);
  await mongoose.connection.db?.dropDatabase();
  const passwordHash = await bcrypt.hash("E2EPassword123!", 12);

  const [customer, agent, admin] = await Promise.all([
    User.create({
      name: "E2E Customer",
      email: "e2e-customer@resolveit.test",
      passwordHash,
      role: "CUSTOMER",
      isActive: true,
    }),
    User.create({
      name: "E2E Agent",
      email: "e2e-agent@resolveit.test",
      passwordHash,
      role: "AGENT",
      isActive: true,
    }),
    User.create({
      name: "E2E Admin",
      email: "e2e-admin@resolveit.test",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    }),
  ]);

  const category = await Category.create({
    name: "E2E Category",
    description: "Browser test category",
    isActive: true,
  });

  await Ticket.create({
    ticketNumber: "RES-3001",
    subject: "Preassigned E2E ticket",
    description: "This ticket is assigned to the E2E agent for browser testing.",
    customerId: customer._id,
    assignedTo: agent._id,
    categoryId: category._id,
    priority: "MEDIUM",
    status: "OPEN",
  });

  console.log(
    `E2E database ready for ${admin.email}, ${agent.email}, ${customer.email}`,
  );
  await disconnectDatabase();
}

reset().catch((error: unknown) => {
  console.error("E2E database setup failed", error);
  process.exitCode = 1;
});
