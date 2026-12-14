import { createCommand } from '../../utils/command.js';
import { User } from '../Models/index.js';
import { publishToQueue } from '../Services/QueueService.js';

export default createCommand({
  name: 'reindex',
  description: 'Reindexar todos os usuários no Elasticsearch via fila RabbitMQ.',
  handle: async () => {
    const users = await User.findAll({ attributes: ['id'] });

    for (const user of users) {
      await publishToQueue('sync-elastic', { action: 'index', userId: user.id });
    }

    console.log(`[reindex] ${users.length} usuário(s) enfileirado(s) para reindexação.`);
  },
});
