import { resolve } from 'path';
import { existsSync } from 'fs';
import * as UserService from '../../Services/UserService.js';

const upload = async (request, response, next) => {
  try {
    const user = await UserService.updatePicture(request.userId, request.file.filename);
    return response.status(200).json(user);
  } catch (error) {
    return next(error);
  }
};

const download = async (request, response, next) => {
  try {
    const targetId = request.params.id ? Number(request.params.id) : request.userId;
    const user = await UserService.getById(targetId);

    if (!user.picture) {
      return response.status(404).json({ error: 'Usuário não possui foto.' });
    }

    const filePath = resolve('storage', user.picture);
    const isFileExists = existsSync(filePath);

    if (!isFileExists) {
      return response.status(404).json({ error: 'Arquivo não encontrado.' });
    }

    return response.sendFile(filePath);
  } catch (error) {
    return next(error);
  }
};

export { upload, download };
