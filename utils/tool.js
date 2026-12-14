import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';

/**
 * Valida e retorna um objeto de tool.
 * @param {{ name: string, description: string, inputSchema: object, handle: Function }} param0
 * @returns {{ name: string, description: string, inputSchema: object, handle: Function }}
 */
export const createTool = ({ name, description, inputSchema, handle }) => {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new Error('createTool: "name" deve ser uma string não vazia.');
  }

  if (typeof description !== 'string' || description.trim() === '') {
    throw new Error('createTool: "description" deve ser uma string não vazia.');
  }

  if (typeof handle !== 'function') {
    throw new Error('createTool: "handle" deve ser uma função.');
  }

  return { name, description, inputSchema: inputSchema ?? {}, handle };
};

/**
 * Varre recursivamente dirPath, importa todos os .js encontrados
 * e retorna um array com todas as tools carregadas.
 * @param {string} dirPath
 * @returns {Promise<Array<{ name: string, description: string, inputSchema: object, handle: Function }>>}
 */
export const loadTools = async (dirPath) => {
  const entries = readdirSync(dirPath);
  const results = [];

  for (const entry of entries) {
    const fullPath = join(dirPath, entry);
    const isDirectory = statSync(fullPath).isDirectory();

    if (isDirectory) {
      const nested = await loadTools(fullPath);
      results.push(...nested);
      continue;
    }

    if (!entry.endsWith('.js')) {
      continue;
    }

    const module = await import(pathToFileURL(fullPath).href);
    const tool = module.default ?? module;

    if (
      typeof tool?.name !== 'string' ||
      typeof tool?.description !== 'string' ||
      typeof tool?.handle !== 'function'
    ) {
      continue;
    }

    results.push(createTool({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      handle: tool.handle,
    }));
  }

  return results;
};
