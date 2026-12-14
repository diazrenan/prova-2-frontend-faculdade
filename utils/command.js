import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';

/**
 * Valida e retorna um objeto de command.
 * @param {{ name: string, description?: string, handle: Function }} param0
 * @returns {{ name: string, description: string, handle: Function }}
 */
export const createCommand = ({ name, description, handle }) => {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new Error('createCommand: "name" deve ser uma string não vazia.');
  }

  if (typeof handle !== 'function') {
    throw new Error('createCommand: "handle" deve ser uma função.');
  }

  return { name, description: description ?? '', handle };
};

/**
 * Varre recursivamente dirPath, importa todos os .js encontrados
 * e retorna um Map<string, { name: string, description: string, handle: Function }>
 * indexado por command.name.
 * @param {string} dirPath
 * @returns {Promise<Map<string, { name: string, description: string, handle: Function }>>}
 */
export const loadCommands = async (dirPath) => {
  const entries = readdirSync(dirPath);
  const map = new Map();

  for (const entry of entries) {
    const fullPath = join(dirPath, entry);
    const isDirectory = statSync(fullPath).isDirectory();

    if (isDirectory) {
      const nested = await loadCommands(fullPath);
      for (const [key, value] of nested) {
        map.set(key, value);
      }
      continue;
    }

    if (!entry.endsWith('.js')) {
      continue;
    }

    const module = await import(pathToFileURL(fullPath).href);
    const command = module.default ?? module;

    if (typeof command?.name !== 'string' || typeof command?.handle !== 'function') {
      continue;
    }

    const validated = createCommand({
      name: command.name,
      description: command.description,
      handle: command.handle,
    });
    map.set(validated.name, validated);
  }

  return map;
};
