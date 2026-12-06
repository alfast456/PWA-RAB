import { z } from "zod";

export const eventCreateSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1).optional(),
  eventDate: z.string().optional(),
  location: z.string().optional(),
  status: z.enum(["PLANNING", "UPCOMING", "COMPLETED"]).optional(),
  notes: z.string().optional(),
});

export const eventUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  eventDate: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  status: z.enum(["PLANNING", "UPCOMING", "COMPLETED"]).optional(),
  notes: z.string().nullable().optional(),
});

export type EventCreateInput = z.infer<typeof eventCreateSchema>;
export type EventUpdateInput = z.infer<typeof eventUpdateSchema>;
