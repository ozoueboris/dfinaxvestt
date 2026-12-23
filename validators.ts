import { z } from "zod";
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  country: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(30),
  language: z.enum(["en","fr","es","de","it"]).default("en")
});
export const loanSchema = z.object({
  amount: z.number().int().min(100).max(1000000),
  durationMonths: z.number().int().min(3).max(120),
  purpose: z.string().trim().min(3).max(500)
});
