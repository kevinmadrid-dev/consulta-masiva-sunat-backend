import { pool } from "../db.js";

export type RucRow = {
  ruc: string;
  razon_social: string;
  estado: string;
  padron_fecha: Date;
  updated_at: Date;
};

export async function getByRuc(ruc: string): Promise<RucRow | null> {
  const q = `
    SELECT ruc, razon_social, estado, padron_fecha, updated_at
    FROM padron_ruc
    WHERE ruc = $1
  `;
  const res = await pool.query(q, [ruc]);
  return res.rowCount ? (res.rows[0] as RucRow) : null;
}

export async function getByRucs(rucs: string[]): Promise<RucRow[]> {
  const unique = Array.from(new Set(rucs));
  const q = `
    SELECT ruc, razon_social, estado, padron_fecha, updated_at
    FROM padron_ruc
    WHERE ruc = ANY($1::text[])
  `;
  const res = await pool.query(q, [unique]);
  return res.rows as RucRow[];
}
