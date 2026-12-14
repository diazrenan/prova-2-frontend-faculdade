import 'dotenv/config';
import { resolve } from 'path';
import { loadCommands } from './utils/command.js';
import { sequelize } from './app/Models/index.js';

const shutdown = async (code) => {
  await sequelize.close();
  process.exit(code);
};

const run = async () => {
  const commandName = process.argv[2];

  if (!commandName) {
    console.error('[command] Uso: node _command.js <nome-do-comando>');
    await shutdown(1);
    return;
  }

  const commands = await loadCommands(resolve('app/Commands'));
  const command = commands.get(commandName);

  if (!command) {
    console.error(`[command] Comando "${commandName}" não encontrado.`);
    console.error(`[command] Disponíveis: ${[...commands.keys()].join(', ')}`);
    await shutdown(1);
    return;
  }

  console.log(`[command] Executando "${commandName}"...`);
  await command.handle();
  await shutdown(0);
};

run().catch(async (error) => {
  console.error('[command] Erro inesperado:', error);
  await shutdown(1);
});
