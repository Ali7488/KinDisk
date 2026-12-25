import { Pool } from "pg";
import { logger } from "../utils/logger.js";
import { readConfig } from "./env.js";

let pool = null;

// Created on first use, so importing the app needs no database settings.
export function getPool() {
  if (!pool) {
    const { db } = readConfig();
    pool = new Pool({ ...db, connectionTimeoutMillis: 5000 });
    pool.on("error", (error) => {
      logger.error("Unexpected PostgreSQL pool error", { message: error.message });
    });
  }
  return pool;
}

export async function closePool() {
  const active = pool;
  pool = null;
  await active?.end();
}
