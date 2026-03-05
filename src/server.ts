import "dotenv/config";
import fastify from "fastify";
import cors from "@fastify/cors";
import { pool } from "./db.js";
import { z } from "zod";

const app = fastify({ logger: true });
const rucSchema = z
  .string()
  .regex(/^\d{11}$/, "RUC inválido (debe tener 11 dígitos)");

app.register(cors, {
  origin: true,
});

app.get("/ruc/:ruc", async (req, reply) => {
  const ruc = rucSchema.parse((req.params as any).ruc);

  const q = `
    SELECT ruc, razon_social, estado, padron_fecha, updated_at
    FROM padron_ruc
    WHERE ruc = $1
  `;
  const res = await pool.query(q, [ruc]);

  if (res.rowCount === 0)
    return reply.code(404).send({ ok: false, error: "NOT_FOUND", ruc });

  return { ok: true, data: res.rows[0] };
});

const start = async () => {
  try {
    await app.listen({ port: 3000, host: "0.0.0.0" });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
