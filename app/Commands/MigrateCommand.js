import { createCommand } from '../../utils/command.js';
import { sequelize } from '../Models/index.js';

export default createCommand({
  name: 'migrate',
  description: 'Sincroniza os Models com o banco de dados (ALTER TABLE).',
  handle: async () => {
    try {
      await sequelize.sync({ alter: true });
      console.log('[migrate] Banco de dados sincronizado com sucesso.');
    } catch (error) {
      console.error('[migrate] Erro ao sincronizar banco de dados:', error);
      throw error;
    }
  },
});
