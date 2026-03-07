import "dotenv/config";
import Fastify from "fastify";
import { rucRoutes } from "./routes/ruc.routes.js";
import { pool } from "./db.js";

const app = Fastify({ logger: true });

const start = async () => {
  try {
    // check DB

    const res = await pool.query("SELECT 1 as ok");
    app.log.info({ rows: res.rows }, "DB check");

    // routes
    await app.register(rucRoutes);

    await app.listen({ port: 3000, host: "0.0.0.0" });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
