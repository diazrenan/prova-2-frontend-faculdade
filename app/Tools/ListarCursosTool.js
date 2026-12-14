import { z } from 'zod';
import { createTool } from '../../utils/tool.js';
import * as CourseService from '../Services/CourseService.js';

const listarCursosTool = createTool({
  name: 'listar_cursos',
  description: `Lista todos os cursos disponíveis na plataforma de forma paginada (20 itens por página).

USE quando: o usuário pedir para ver, listar ou navegar pelos cursos da plataforma; quando precisar verificar quais cursos existem; quando precisar encontrar o ID de um curso pelo nome para usar em outra tool; quando quiser checar quantos cursos existem no total.

NÃO USE quando: precisar das mensagens ou do chat de um curso (use ultimas_mensagens_da_sala); quando precisar de cursos de um usuário específico (use a API REST /me/courses); quando precisar criar, editar ou remover cursos (use a API REST de cursos).`,

  inputSchema: z.object({
    page: z.number().optional().describe(
      'Número da página a retornar (começa em 1). Omita ou envie 1 para a primeira página. O campo "next" na resposta indica a próxima página disponível, ou null se for a última.',
    ),
  }),

  handle: async ({ page }) => {
    const result = await CourseService.listPaginated(page ?? 1, 20);
    return result.data;
  },
});

export default listarCursosTool;
