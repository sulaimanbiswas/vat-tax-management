import nextEnv from "@next/env";
import { createJiti } from "jiti";

nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV === "development");

const jiti = createJiti(import.meta.url, { tsconfigPaths: true });

try {
  const { seedFirstAdministrator } = await jiti.import("./seeder.ts");
  await seedFirstAdministrator();
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Account setup failed",
  );
  process.exitCode = 1;
}
