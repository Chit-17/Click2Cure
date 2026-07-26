import { z } from 'zod';

export const scheduleSchema = z.object({
  docid: z.string().min(1, 'Doctor ID is required'),
  title: z.string().min(1, 'Session title is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  nop: z.number().int().positive('Number of patients must be a positive integer'),
});
