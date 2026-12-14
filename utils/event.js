/**
 * Factory for Socket.IO event handlers.
 * @param {{ name: string, handle: (payload: unknown, context: unknown) => Promise<void> }} definition
 */
export const createEvent = (definition) => definition;

/**
 * Loads all event modules from app/Events recursively.
 * Returns a flat array of event definitions.
 */
export const loadEvents = async () => {
  const { readdirSync, statSync } = await import("fs");
  const { join, dirname } = await import("path");
  const { fileURLToPath } = await import("url");

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const eventsDir = join(__dirname, "..", "app", "Events");

  const collect = (dir) => {
    const entries = readdirSync(dir);
    const files = [];
    for (const entry of entries) {
      const full = join(dir, entry);
      const isDir = statSync(full).isDirectory();
      if (isDir) {
        files.push(...collect(full));
        continue;
      }
      if (entry.endsWith(".js")) {
        files.push(full);
      }
    }
    return files;
  };

  const files = collect(eventsDir);
  const events = [];

  for (const file of files) {
    const mod = await import(`file:///${file.replace(/\\/g, "/")}`);
    if (mod.default) {
      events.push(mod.default);
    }
  }

  return events;
};
