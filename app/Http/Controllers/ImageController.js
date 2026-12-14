import { resolve } from 'path';
import { existsSync } from 'fs';
import * as UserService from '../../Services/UserService.js';

const upload = async (request, response) => {
  const user = await UserService.updatePicture(request.userId, request.file.filename);
  response.status(200).json(user);
};

const download = async (request, response) => {
  const targetId = request.params.id ? Number(request.params.id) : request.userId;
  const user = await UserService.getById(targetId);

  if (!user.picture) {
    response.status(404).json({ error: 'Usuário não possui foto.' });
    return;
  }

  const filePath = resolve('storage', user.picture);
  const isFileExists = existsSync(filePath);

  if (!isFileExists) {
    response.status(404).json({ error: 'Arquivo não encontrado.' });
    return;
  }

  response.sendFile(filePath);
};

export { upload, download };
