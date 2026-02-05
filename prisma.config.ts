import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use DATABASE_URL if set, otherwise use a dummy URL (db will be disabled at runtime)
    url: process.env.DATABASE_URL || "postgresql://localhost:5432/dummy",
  },
});
