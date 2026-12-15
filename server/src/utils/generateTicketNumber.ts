import { Ticket } from "../models/Ticket.model";

export async function generateTicketNumber(): Promise<string> {
  const latestTicket = await Ticket.findOne(
    { ticketNumber: /^RES-\d+$/ },
    { ticketNumber: 1 },
  ).sort({ ticketNumber: -1 });

  if (!latestTicket) {
    return "RES-1001";
  }

  const latestSequence = Number(latestTicket.ticketNumber.split("-")[1]);
  return `RES-${latestSequence + 1}`;
}
