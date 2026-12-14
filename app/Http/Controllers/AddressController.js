import * as AddressService from '../../Services/AddressService.js';

const index = async (request, response, next) => {
  try {
    const addresses = await AddressService.listByUser(request.userId);
    return response.status(200).json(addresses);
  } catch (error) {
    return next(error);
  }
};

const store = async (request, response, next) => {
  try {
    const address = await AddressService.createForUser(request.userId, request.body);
    return response.status(201).json(address);
  } catch (error) {
    return next(error);
  }
};

const update = async (request, response, next) => {
  try {
    const address = await AddressService.updateForUser(
      request.userId,
      Number(request.params.id),
      request.body
    );
    return response.status(200).json(address);
  } catch (error) {
    return next(error);
  }
};

const destroy = async (request, response, next) => {
  try {
    await AddressService.deleteForUser(request.userId, Number(request.params.id));
    return response.status(204).send();
  } catch (error) {
    return next(error);
  }
};

export { index, store, update, destroy };
