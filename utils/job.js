/**
 * Factory for RabbitMQ job handlers.
 * @param {{ name: string, handle: (payload: unknown) => Promise<void> }} definition
 */
export const createJob = (definition) => definition;

/**
 * Loads all job modules from app/Jobs.
 * Returns a flat array of job definitions keyed by name.
 */
export const loadJobs = async () => {
  const { readdirSync } = await import("fs");
  const { join, dirname } = await import("path");
  const { fileURLToPath } = await import("url");

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const jobsDir = join(__dirname, "..", "app", "Jobs");

  const files = readdirSync(jobsDir).filter((f) => f.endsWith(".js"));
  const jobs = {};

  for (const file of files) {
    const full = join(jobsDir, file);
    const mod = await import(`file:///${full.replace(/\\/g, "/")}`);
    if (mod.default && mod.default.name) {
      jobs[mod.default.name] = mod.default;
    }
  }

  return jobs;
};
