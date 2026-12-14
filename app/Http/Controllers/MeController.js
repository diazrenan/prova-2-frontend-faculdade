import * as UserService from '../../Services/UserService.js';

const show = async (request, response, next) => {
  try {
    const user = await UserService.getById(request.userId);
    return response.status(200).json(user);
  } catch (error) {
    return next(error);
  }
};

const update = async (request, response, next) => {
  try {
    const user = await UserService.updateMe(request.userId, request.body);
    return response.status(200).json(user);
  } catch (error) {
    return next(error);
  }
};

export { show, update };
