import * as z from "zod";

export const OPEN_TIME = "09:00";

export const CLOSE_TIME = "18:00";

export const LONGEST_MINUTES = 120;

const MINUTES_IN_HOUR = 60;

const timeSchema = z.string().regex(/^\d{2}:\d{2}$/);

export const roomSchema = z.object({ id: z.number(), name: z.string().min(1), capacity: z.number().int().min(1) });

export type Room = z.infer<typeof roomSchema>;

export const reservationSchema = z.object({
  id: z.number(),
  roomName: z.string(),
  date: z.iso.date(),
  startTime: timeSchema,
  endTime: timeSchema,
  attendees: z.number(),
});

export type Reservation = z.infer<typeof reservationSchema>;

function minutesOf(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * MINUTES_IN_HOUR + minutes;
}

function isAllowedSlot({ startTime, endTime }: { startTime: string; endTime: string }) {
  return startTime < endTime && startTime >= OPEN_TIME && endTime <= CLOSE_TIME && minutesOf(endTime) - minutesOf(startTime) <= LONGEST_MINUTES;
}

const slotShape = { date: z.iso.date(), startTime: timeSchema, endTime: timeSchema, attendees: z.coerce.number().int().min(1) };

export const slotSchema = z.object(slotShape).refine(isAllowedSlot);

export type Slot = z.infer<typeof slotSchema>;

export const newReservationSchema = z.object({ ...slotShape, roomId: z.coerce.number() }).refine(isAllowedSlot);

export type NewReservation = z.infer<typeof newReservationSchema>;

export const slotDraftSchema = z.object({
  date: z.string().default(""),
  startTime: z.string().default(""),
  endTime: z.string().default(""),
  attendees: z.string().default(""),
});

export const roomChangeSchema = z.object({ name: z.string().trim().min(1), capacity: z.coerce.number().int().min(1) });

export type RoomChange = z.infer<typeof roomChangeSchema>;
