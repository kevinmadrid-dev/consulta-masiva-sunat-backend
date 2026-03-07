import type { FastifyInstance } from "fastify";
import { rucSchema, batchSchema } from "../schemas/ruc.schema.js";
import { getByRuc, getByRucs } from "../services/ruc.service.js";

export async function rucRoutes(app: FastifyInstance) {
  app.get("/ruc/:ruc", async (req, reply) => {
    const ruc = rucSchema.parse((req.params as any).ruc);

    const data = await getByRuc(ruc);
    if (!data)
      return reply.code(404).send({ ok: false, error: "NOT_FOUND", ruc });

    return { ok: true, data };
  });

  app.post("/ruc/batch", async (req) => {
    const { rucs } = batchSchema.parse(req.body);

    const rows = await getByRucs(rucs);
    const map = new Map(rows.map((x) => [x.ruc, x]));

    // respuesta alineada al input (útil para front)
    const unique = Array.from(new Set(rucs));
    const results = unique.map((ruc) => ({
      ruc,
      found: map.has(ruc),
      data: map.get(ruc) ?? null,
    }));

    return { ok: true, total: unique.length, found: rows.length, results };
  });
}
