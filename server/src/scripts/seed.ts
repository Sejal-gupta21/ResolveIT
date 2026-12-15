import "dotenv/config";

import bcrypt from "bcryptjs";

import { connectDatabase, disconnectDatabase } from "../config/database";
import { getEnvironment } from "../config/env";
import { Category } from "../models/Category.model";
import { Ticket } from "../models/Ticket.model";
import { User } from "../models/User.model";

async function seed() {
  const environment = getEnvironment();
  if (environment.NODE_ENV === "production") {
    throw new Error("Database seeding is disabled in production");
  }

  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 16) {
    throw new Error(
      "Set a local-only SEED_PASSWORD with at least 16 characters before seeding",
    );
  }

  if (!environment.MONGODB_URI) {
    throw new Error("MONGODB_URI is required to seed the database");
  }

  await connectDatabase(environment.MONGODB_URI);

  const passwordHash = await bcrypt.hash(seedPassword, 12);
  const users = [
    {
      name: "ResolveIT Admin",
      email: "admin@resolveit.local",
      passwordHash,
      role: "ADMIN" as const,
      isActive: true,
    },
    {
      name: "ResolveIT Agent",
      email: "agent@resolveit.local",
      passwordHash,
      role: "AGENT" as const,
      isActive: true,
    },
    {
      name: "ResolveIT Customer",
      email: "customer@resolveit.local",
      passwordHash,
      role: "CUSTOMER" as const,
      isActive: true,
    },
  ];

  for (const user of users) {
    await User.findOneAndUpdate(
      { email: user.email },
      { $set: user },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
  }

  const categoryDefinitions = [
    {
      name: "Technical Support",
      description: "Application and technical issues",
      isActive: true,
    },
    {
      name: "Account Access",
      description: "Login and account access requests",
      isActive: true,
    },
    {
      name: "Billing",
      description: "Payments and subscription questions",
      isActive: true,
    },
  ];

  for (const category of categoryDefinitions) {
    await Category.findOneAndUpdate(
      { name: { $regex: `^${escapeRegex(category.name)}$`, $options: "i" } },
      { $set: category },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
  }

  const admin = await User.findOne({ email: "admin@resolveit.local" });
  const agent = await User.findOne({ email: "agent@resolveit.local" });
  const customer = await User.findOne({ email: "customer@resolveit.local" });
  const category = await Category.findOne({ name: "Technical Support" });

  if (admin && agent && customer && category) {
    const existing = await Ticket.findOne({
      ticketNumber: "RES-1001",
    });
    if (!existing) {
      await Ticket.create({
        ticketNumber: "RES-1001",
        subject: "Unable to sign in after password reset",
        description:
          "The password reset completed successfully, but the login form continues to reject my credentials.",
        customerId: customer._id,
        assignedTo: agent._id,
        categoryId: category._id,
        priority: "HIGH",
        status: "IN_PROGRESS",
      });
    }
  }

  console.log("ResolveIT database seeded successfully");
  console.log("Customer: customer@resolveit.local");
  console.log("Agent: agent@resolveit.local");
  console.log("Admin: admin@resolveit.local");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
