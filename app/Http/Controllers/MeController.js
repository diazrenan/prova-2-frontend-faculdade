import * as UserService from '../../Services/UserService.js';

const show = async (request, response) => {
  const user = await UserService.getById(request.userId);
  response.status(200).json(user);
};

const update = async (request, response) => {
  const user = await UserService.updateMe(request.userId, request.body);
  response.status(200).json(user);
};

export { show, update };
