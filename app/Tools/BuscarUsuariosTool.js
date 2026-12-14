import { z } from 'zod';
import { createTool } from '../../utils/tool.js';
import * as ElasticService from '../Services/ElasticService.js';

const buscarUsuariosTool = createTool({
  name: 'buscar_usuarios',
  description: `Busca usuários cadastrados no sistema usando pesquisa full-text com tolerância a erros de digitação (fuzzy match) nos campos nome e e-mail.

USE quando: o usuário pedir para localizar, procurar ou listar pessoas/usuários pelo nome ou e-mail; quando precisar encontrar um usuário específico pelo nome parcial ou completo; quando precisar confirmar se um usuário existe no sistema.

NÃO USE quando: precisar de dados de autenticação ou senha (nunca retornado); quando precisar de um usuário pelo ID exato (use diretamente a API REST /users/:id); quando precisar de métricas ou estatísticas sobre usuários.`,

  inputSchema: z.object({
    query: z.string().describe(
      'Texto a pesquisar no nome ou e-mail do usuário. Aceita strings parciais e tolera erros de digitação. Exemplos: "maria", "silva", "maria@exemplo.com".',
    ),
  }),

  handle: async ({ query }) => {
    const result = await ElasticService.searchUsers(query, 1, 10);

    const safeData = result.data.map(({ password: _pw, ...user }) => user);

    return { ...result, data: safeData };
  },
});

export default buscarUsuariosTool;
