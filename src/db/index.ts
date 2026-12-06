import { drizzle } from "drizzle-orm/node-postgres";
import postgres from "postgres";

async function main() {
  const client = postgres(process.env.NODE_ENV);
  const db = drizzle({ client });
}

main();
