import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Factory for RabbitMQ job handlers.
 * @param {{ name: string, handle: (payload: unknown) => Promise<void> }} definition
 */
const createJob = (definition) => definition;

/**
 * Loads all job modules from app/Jobs.
 * Returns a map of { [queueName]: job }.
 */
const loadJobs = async () => {
  const jobsDir = join(__dirname, '..', 'app', 'Jobs');
  const files = readdirSync(jobsDir).filter((f) => f.endsWith('.js'));
  const jobs = {};

  for (const file of files) {
    const full = join(jobsDir, file);
    const mod = await import(`file:///${full.replace(/\\/g, '/')}`);
    if (mod.default && mod.default.name) {
      jobs[mod.default.name] = mod.default;
    }
  }

  return jobs;
};

export { createJob, loadJobs };
