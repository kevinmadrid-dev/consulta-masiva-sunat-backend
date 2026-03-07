import type { FastifyInstance } from "fastify";
import { rucSchema, batchSchema } from "../schemas/ruc.schema.js";
import { getByRuc, getByRucs } from "../services/ruc.service.js";

export async function rucRoutes(app: FastifyInstance) {
  // GET ruc individual
  app.get("/ruc/:ruc", async (req, reply) => {
    const ruc = rucSchema.parse((req.params as any).ruc);

    const data = await getByRuc(ruc);
    if (!data)
      return reply.code(404).send({ ok: false, error: "NOT_FOUND", ruc });

    return { ok: true, data };
  });

  // Parser: Extrae RUCs desde front
  function parseRucsFromInput(input: string) {
    // Separa por espacios, saltos de línea, coma, pipe, guion, tabs, etc.
    const tokens = input
      .split(/[\s,|\-]+/g)
      .map((t) => t.trim())
      .filter(Boolean);

    const valid: string[] = [];
    const invalid: string[] = [];
    const seen = new Set<string>(); // Preservar orden y evitar duplicados

    for (const token of tokens) {
      const digits = token.replace(/\D/g, ""); // Solo números

      if (/^\d{11}$/.test(digits)) {
        if (!seen.has(digits)) {
          seen.add(digits);
          valid.push(digits);
        }
      } else {
        invalid.push(token);
      }
    }

    return { tokens, valid, invalid };
  }

  // POST rucs masivos
  app.post("/ruc/batch", async (req, reply) => {
    const { input } = batchSchema.parse(req.body);

    const { tokens, valid, invalid } = parseRucsFromInput(input);

    const MAX = 50;

    if (valid.length === 0) {
      return reply.code(400).send({
        ok: false,
        error: "NO_VALID_RUCS",
        totalTokens: tokens.length,
        invalid,
      });
    }

    if (valid.length > MAX) {
      return reply.code(413).send({
        ok: false,
        error: "TOO_MANY_RUCS",
        max: MAX,
        got: valid.length,
      });
    }

    const rows = await getByRucs(valid);
    const map = new Map(rows.map((x) => [x.ruc, x]));

    const results = valid.map((ruc) => ({
      ruc,
      found: map.has(ruc),
      data: map.get(ruc) ?? null,
    }));

    return {
      ok: true,
      totalTokens: tokens.length,
      valid: valid.length,
      invalidCount: invalid.length,
      invalid,
      found: rows.length,
      results,
    };
  });
}
