import supertest from "supertest";

const apiUrl = process.env.TEST_API_URL ?? "http://127.0.0.1:5051";
const integrationDescribe = process.env.TEST_API_URL ? describe : describe.skip;
const customer = supertest.agent(apiUrl);
const agent = supertest.agent(apiUrl);
const admin = supertest.agent(apiUrl);

async function login(
  session: supertest.SuperAgentTest,
  email: string,
  password = "Integration123!",
) {
  const response = await session.post("/api/auth/login").send({ email, password });
  if (response.status !== 200) {
    throw new Error(`Login failed for ${email}: ${response.status} ${response.text}`);
  }
  return response;
}

integrationDescribe("ResolveIT isolated database integration", () => {
  beforeAll(async () => {
    await login(
      customer,
      "integration-customer@resolveit.test",
    );
    await login(agent, "integration-agent@resolveit.test");
    await login(admin, "integration-admin@resolveit.test");
  });

  it("authenticates all three roles and restores sessions", async () => {
    const customerMe = await customer.get("/api/auth/me");
    const agentMe = await agent.get("/api/auth/me");
    const adminMe = await admin.get("/api/auth/me");

    expect(customerMe.status).toBe(200);
    expect(customerMe.body.data.user.role).toBe("CUSTOMER");
    expect(agentMe.body.data.user.role).toBe("AGENT");
    expect(adminMe.body.data.user.role).toBe("ADMIN");
  });

  it("rejects duplicate email registration and public role elevation", async () => {
    const duplicate = await customer
      .post("/api/auth/register")
      .send({
        name: "Duplicate",
        email: "integration-customer@resolveit.test",
        password: "SecurePassword123!",
      });
    expect(duplicate.status).toBe(409);

    const elevation = await supertest(apiUrl)
      .post("/api/auth/register")
      .send({
        name: "Role Injection",
        email: "role-injection@resolveit.test",
        password: "SecurePassword123!",
        role: "ADMIN",
      });
    expect(elevation.status).toBe(201);
    expect(elevation.body.data.user.role).toBe("CUSTOMER");
  });

  it("creates, retrieves, updates and filters a customer ticket", async () => {
    const categories = await customer.get("/api/categories");
    expect(categories.status).toBe(200);
    const categoryId = categories.body.data.categories[0]._id;

    const created = await customer.post("/api/tickets").send({
      subject: "Integration ticket workflow",
      description: "A deterministic ticket created by database integration tests.",
      categoryId,
      priority: "HIGH",
    });
    expect(created.status).toBe(201);
    const ticketId = created.body.data.ticket._id;

    const retrieved = await customer.get(`/api/tickets/${ticketId}`);
    expect(retrieved.status).toBe(200);
    expect(retrieved.body.data.ticket.ticketNumber).toMatch(/^RES-\d{4,}$/);

    const updated = await customer.patch(`/api/tickets/${ticketId}`).send({
      subject: "Updated integration ticket",
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data.ticket.subject).toBe("Updated integration ticket");

    const filtered = await customer.get("/api/tickets?status=OPEN&priority=HIGH");
    expect(filtered.status).toBe(200);
  });

  it("allows assignment and status transitions only for permitted roles", async () => {
    const assignedTicket = await admin.get("/api/tickets/").then(async (list) => {
      return list.body.data.tickets.find(
        (ticket: { ticketNumber: string }) =>
          ticket.ticketNumber === "RES-2001",
      );
    });
    expect(assignedTicket).toBeDefined();

    const reassigned = await admin
      .patch(`/api/tickets/${assignedTicket._id}/assign`)
      .send({
        assignedTo: (await agent.get("/api/auth/me")).body.data.user.id,
      });
    expect(reassigned.status).toBe(200);

    const forbiddenCustomerAssignment = await customer
      .patch(`/api/tickets/${assignedTicket._id}/assign`)
      .send({ assignedTo: null });
    expect(forbiddenCustomerAssignment.status).toBe(403);

    const inProgress = await agent
      .patch(`/api/tickets/${assignedTicket._id}/status`)
      .send({ status: "IN_PROGRESS" });
    expect(inProgress.status).toBe(200);
    expect(inProgress.body.data.ticket.status).toBe("IN_PROGRESS");

    const invalidTransition = await agent
      .patch(`/api/tickets/${assignedTicket._id}/status`)
      .send({ status: "OPEN" });
    expect(invalidTransition.status).toBe(400);
  });

  it("keeps internal notes private from customers", async () => {
    const list = await admin.get("/api/tickets");
    const ticket = list.body.data.tickets.find(
      (item: { ticketNumber: string }) => item.ticketNumber === "RES-2001",
    );

    const publicComment = await agent
      .post(`/api/tickets/${ticket._id}/comments`)
      .send({ message: "Public integration response", isInternal: false });
    expect(publicComment.status).toBe(201);

    const internalComment = await agent
      .post(`/api/tickets/${ticket._id}/comments`)
      .send({ message: "Private integration note", isInternal: true });
    expect(internalComment.status).toBe(201);

    const customerComments = await customer.get(
      `/api/tickets/${ticket._id}/comments`,
    );
    expect(customerComments.status).toBe(200);
    const messages = customerComments.body.data.comments.map(
      (comment: { message: string }) => comment.message,
    );
    expect(messages).not.toContain("Private integration note");
  });

  it("restricts notification access to the authenticated user", async () => {
    const customerNotifications = await customer.get("/api/notifications");
    expect(customerNotifications.status).toBe(200);

    const unread = customerNotifications.body.data.notifications.filter(
      (item: { isRead: boolean }) => !item.isRead,
    );
    if (unread.length > 0) {
      const markRead = await customer.patch(
        `/api/notifications/${unread[0]._id}/read`,
      );
      expect(markRead.status).toBe(200);
    }

    const markAll = await customer.patch("/api/notifications/read-all");
    expect(markAll.status).toBe(200);
  });

  it("returns role-protected analytics and persistent preferences", async () => {
    const adminAnalytics = await admin.get(
      "/api/analytics/admin?startDate=2020-01-01T00:00:00.000Z&endDate=2099-12-31T23:59:59.999Z",
    );
    expect(adminAnalytics.status).toBe(200);
    expect(adminAnalytics.body.data.analytics.totals).toBeDefined();

    const agentAnalytics = await agent.get("/api/analytics/agent");
    expect(agentAnalytics.status).toBe(200);

    const customerForbidden = await customer.get("/api/analytics/admin");
    expect(customerForbidden.status).toBe(403);

    const update = await customer.patch("/api/auth/preferences").send({
      emailNotifications: false,
      desktopNotifications: true,
    });
    expect(update.status).toBe(200);

    const preferences = await customer.get("/api/auth/preferences");
    expect(preferences.status).toBe(200);
    expect(preferences.body.data.preferences).toEqual({
      emailNotifications: false,
      desktopNotifications: true,
    });
  });

  it("rejects unauthenticated protected routes", async () => {
    const me = await supertest(apiUrl).get("/api/auth/me");
    const tickets = await supertest(apiUrl).get("/api/tickets");
    const users = await supertest(apiUrl).get("/api/users");

    expect(me.status).toBe(401);
    expect(tickets.status).toBe(401);
    expect(users.status).toBe(401);
  });
});
