import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';

/**
 * Valida e retorna um objeto de evento.
 * @param {{ name: string, handle: Function }} param0
 * @returns {{ name: string, handle: Function }}
 */
export const createEvent = ({ name, handle }) => {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new Error('createEvent: "name" deve ser uma string não vazia.');
  }

  if (typeof handle !== 'function') {
    throw new Error('createEvent: "handle" deve ser uma função.');
  }

  return { name, handle };
};

/**
 * Varre recursivamente dirPath, importa todos os .js encontrados
 * e retorna um array de { name, handle } válidos.
 * @param {string} dirPath
 * @returns {Promise<Array<{ name: string, handle: Function }>>}
 */
export const loadEvents = async (dirPath) => {
  const entries = readdirSync(dirPath);
  const results = [];

  for (const entry of entries) {
    const fullPath = join(dirPath, entry);
    const isDirectory = statSync(fullPath).isDirectory();

    if (isDirectory) {
      const nested = await loadEvents(fullPath);
      results.push(...nested);
      continue;
    }

    if (!entry.endsWith('.js')) {
      continue;
    }

    const module = await import(pathToFileURL(fullPath).href);
    const event = module.default ?? module;

    if (typeof event?.name !== 'string' || typeof event?.handle !== 'function') {
      continue;
    }

    results.push(createEvent({ name: event.name, handle: event.handle }));
  }

  return results;
};
