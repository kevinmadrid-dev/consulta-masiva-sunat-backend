import { z } from "zod";

export const rucSchema = z
  .string()
  .regex(/^\d{11}$/, "RUC inválido (11 dígitos)");

// Para masivo: el front manda texto sucio
export const batchSchema = z.object({
  input: z.string().min(1, "Input vacío"),
});
