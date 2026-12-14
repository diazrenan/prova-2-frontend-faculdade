import { z } from 'zod';
import { createTool } from '../../utils/tool.js';
import * as MessageService from '../Services/MessageService.js';

const ultimasMensagensSalaTool = createTool({
  name: 'ultimas_mensagens_da_sala',
  description: `Retorna as 15 mensagens mais recentes do chat de um curso (sala), ordenadas da mais antiga para a mais nova, com dados básicos do autor (id, nome, e-mail — sem senha).

USE quando: o usuário pedir para ver, resumir ou analisar a conversa de uma sala/curso; quando precisar saber o que foi discutido recentemente em um curso; quando precisar de contexto sobre as últimas interações de um grupo.

NÃO USE quando: não souber o courseId — obtenha-o primeiro com listar_cursos; quando precisar do histórico completo (esta tool retorna apenas as 15 mais recentes); quando precisar enviar uma mensagem (use a conexão WebSocket, não esta tool).`,

  inputSchema: z.object({
    courseId: z.number().describe(
      'ID numérico do curso cuja sala de chat se quer consultar. Use listar_cursos para descobrir o ID caso não saiba. Exemplo: 3.',
    ),
  }),

  handle: async ({ courseId }) => {
    const messages = await MessageService.listRecentByCourse(courseId, 15);
    return messages;
  },
});

export default ultimasMensagensSalaTool;
