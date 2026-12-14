import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';

/**
 * Valida e retorna um objeto de job.
 * @param {{ name: string, handle: Function }} param0
 * @returns {{ name: string, handle: Function }}
 */
export const createJob = ({ name, handle }) => {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new Error('createJob: "name" deve ser uma string não vazia.');
  }

  if (typeof handle !== 'function') {
    throw new Error('createJob: "handle" deve ser uma função.');
  }

  return { name, handle };
};

/**
 * Varre recursivamente dirPath, importa todos os .js encontrados
 * e retorna um Map<string, { name: string, handle: Function }> indexado por job.name.
 * @param {string} dirPath
 * @returns {Promise<Map<string, { name: string, handle: Function }>>}
 */
export const loadJobs = async (dirPath) => {
  const entries = readdirSync(dirPath);
  const map = new Map();

  for (const entry of entries) {
    const fullPath = join(dirPath, entry);
    const isDirectory = statSync(fullPath).isDirectory();

    if (isDirectory) {
      const nested = await loadJobs(fullPath);
      for (const [key, value] of nested) {
        map.set(key, value);
      }
      continue;
    }

    if (!entry.endsWith('.js')) {
      continue;
    }

    const module = await import(pathToFileURL(fullPath).href);
    const job = module.default ?? module;

    if (typeof job?.name !== 'string' || typeof job?.handle !== 'function') {
      continue;
    }

    const validated = createJob({ name: job.name, handle: job.handle });
    map.set(validated.name, validated);
  }

  return map;
};
