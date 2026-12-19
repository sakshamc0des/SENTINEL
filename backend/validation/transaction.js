import { z } from 'zod'

export const transactionSchema = z.object({
  userId: z.string().trim().min(1).max(128),
  amount: z.number().finite().positive().max(100000000),
  location: z.string().trim().min(1).max(200),
  lat: z.number().finite().min(-90).max(90),
  lon: z.number().finite().min(-180).max(180),
  deviceId: z.string().trim().min(1).max(128),
  merchant: z.string().trim().min(1).max(200),
  mlFeatures: z.object({
    Time: z.number().finite(),
    Amount: z.number().finite().nonnegative(),
    ...Object.fromEntries(Array.from({ length: 28 }, (_, index) => [`V${index + 1}`, z.number().finite()])),
  }).strict(),
  organization: z.string().trim().min(1).max(200).optional(),
  demoGenerated: z.boolean().optional(),
}).strict()
