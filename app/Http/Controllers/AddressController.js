import * as AddressService from '../../Services/AddressService.js';

const index = async (request, response) => {
  const addresses = await AddressService.listByUser(request.userId);
  response.status(200).json(addresses);
};

const store = async (request, response) => {
  const address = await AddressService.createForUser(request.userId, request.body);
  response.status(201).json(address);
};

const update = async (request, response) => {
  const address = await AddressService.updateForUser(
    request.userId,
    Number(request.params.id),
    request.body
  );
  response.status(200).json(address);
};

const destroy = async (request, response) => {
  await AddressService.deleteForUser(request.userId, Number(request.params.id));
  response.status(204).send();
};

export { index, store, update, destroy };
