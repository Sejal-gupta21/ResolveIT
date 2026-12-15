import { Types } from "mongoose";

import { Ticket } from "../models/Ticket.model";
import { User } from "../models/User.model";

export async function getAdminAnalytics(
  startDate?: Date,
  endDate?: Date,
) {
  const dateMatch: Record<string, unknown> = {};
  if (startDate || endDate) {
    dateMatch.createdAt = {};
    if (startDate) (dateMatch.createdAt as Record<string, Date>).$gte = startDate;
    if (endDate) (dateMatch.createdAt as Record<string, Date>).$lte = endDate;
  }

  const [
    statusCounts,
    priorityCounts,
    categoryCounts,
    ticketTotals,
    monthlyTrends,
    averageResolution,
    agentWorkload,
  ] = await Promise.all([
    Ticket.aggregate([
      ...(Object.keys(dateMatch).length > 0 ? [{ $match: dateMatch }] : []),
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      ...(Object.keys(dateMatch).length > 0 ? [{ $match: dateMatch }] : []),
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      ...(Object.keys(dateMatch).length > 0 ? [{ $match: dateMatch }] : []),
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      { $project: { _id: 0, name: "$category.name", count: 1 } },
    ]),
    Promise.all([
      Ticket.countDocuments(dateMatch),
      User.countDocuments({ role: "CUSTOMER", isActive: true }),
      User.countDocuments({ role: "AGENT", isActive: true }),
    ]),
    Ticket.aggregate([
      {
        $match: Object.keys(dateMatch).length > 0
          ? dateMatch
          : {
              createdAt: {
                $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
              },
            },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Ticket.aggregate([
      {
        $match: {
          resolvedAt: { $ne: null },
          ...(Object.keys(dateMatch).length > 0 ? dateMatch : {}),
        },
      },
      {
        $project: {
          resolutionMs: { $subtract: ["$resolvedAt", "$createdAt"] },
        },
      },
      { $group: { _id: null, averageMs: { $avg: "$resolutionMs" } } },
    ]),
    Ticket.aggregate([
      {
        $match: {
          assignedTo: { $ne: null },
          ...(Object.keys(dateMatch).length > 0 ? dateMatch : {}),
        },
      },
      { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "agent",
        },
      },
      { $unwind: "$agent" },
      { $project: { _id: 0, agentId: "$agent._id", name: "$agent.name", count: 1 } },
    ]),
  ]);

  const statusMap = Object.fromEntries(
    statusCounts.map((item: { _id: string; count: number }) => [item._id, item.count]),
  );
  const [totalTickets, totalCustomers, totalAgents] = ticketTotals;

  return {
    totals: {
      totalTickets,
      totalCustomers,
      totalAgents,
      openTickets: statusMap.OPEN ?? 0,
      inProgressTickets: statusMap.IN_PROGRESS ?? 0,
      waitingTickets: statusMap.WAITING_FOR_CUSTOMER ?? 0,
      resolvedTickets: statusMap.RESOLVED ?? 0,
      closedTickets: statusMap.CLOSED ?? 0,
      averageResolutionHours:
        averageResolution[0]?.averageMs
          ? Math.round(averageResolution[0].averageMs / 36e5 * 10) / 10
          : 0,
    },
    ticketDistribution: {
      byStatus: statusCounts,
      byPriority: priorityCounts,
      byCategory: categoryCounts,
      monthlyTrends,
    },
    agentWorkload,
  };
}

export async function getAgentAnalytics(
  agentId: Types.ObjectId,
  startDate?: Date,
  endDate?: Date,
) {
  const dateMatch: Record<string, unknown> = {};
  if (startDate || endDate) {
    dateMatch.createdAt = {};
    if (startDate) (dateMatch.createdAt as Record<string, Date>).$gte = startDate;
    if (endDate) (dateMatch.createdAt as Record<string, Date>).$lte = endDate;
  }
  const assignedFilter = { assignedTo: agentId, ...dateMatch };
  const openFilter: Record<string, unknown> = {
    assignedTo: agentId,
    status: { $in: ["OPEN", "IN_PROGRESS"] },
    ...dateMatch,
  };
  const urgentFilter: Record<string, unknown> = {
    assignedTo: agentId,
    priority: { $in: ["HIGH", "URGENT"] },
    ...dateMatch,
  };
  const resolvedFilter: Record<string, unknown> = {
    assignedTo: agentId,
    status: "RESOLVED",
    ...dateMatch,
  };
  const [assigned, open, urgent, resolved, averageResolution, statusCounts, priorityCounts] = await Promise.all([
    Ticket.countDocuments(assignedFilter),
    Ticket.countDocuments(openFilter),
    Ticket.countDocuments(urgentFilter),
    Ticket.countDocuments(resolvedFilter),
    Ticket.aggregate([
      { $match: { assignedTo: agentId, resolvedAt: { $ne: null } } },
      { $project: { resolutionMs: { $subtract: ["$resolvedAt", "$createdAt"] } } },
      { $group: { _id: null, averageMs: { $avg: "$resolutionMs" } } },
    ]),
    Ticket.aggregate([
      { $match: { assignedTo: agentId, ...(Object.keys(dateMatch).length > 0 ? dateMatch : {}) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { assignedTo: agentId, ...(Object.keys(dateMatch).length > 0 ? dateMatch : {}) } },
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]),
  ]);

  return {
    assigned,
    open,
    highPriority: urgent,
    resolved,
    statusCounts,
    priorityCounts,
    averageResolutionHours:
      averageResolution[0]?.averageMs
        ? Math.round(averageResolution[0].averageMs / 36e5 * 10) / 10
        : 0,
  };
}
