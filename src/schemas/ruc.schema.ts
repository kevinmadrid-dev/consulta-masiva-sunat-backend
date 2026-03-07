import { z } from "zod";

export const rucSchema = z
  .string()
  .regex(/^\d{11}$/, "RUC inválido (11 dígitos)");

export const batchSchema = z.object({
  rucs: z.array(rucSchema).min(1).max(50),
});
