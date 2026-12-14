import { Address } from '../Models/index.js';

const listByUser = async (userId) => {
  return Address.findAll({ where: { id_user: userId } });
};

const createForUser = async (userId, { name, district, city }) => {
  return Address.create({ id_user: userId, name, district, city });
};

const updateForUser = async (userId, addressId, payload) => {
  const address = await Address.findOne({
    where: { id: addressId, id_user: userId },
  });

  if (!address) {
    const error = new Error('Endereço não encontrado.');
    error.status = 404;
    throw error;
  }

  await address.update(payload);
  return address;
};

const deleteForUser = async (userId, addressId) => {
  const address = await Address.findOne({
    where: { id: addressId, id_user: userId },
  });

  if (!address) {
    const error = new Error('Endereço não encontrado.');
    error.status = 404;
    throw error;
  }

  await address.destroy();
};

export { listByUser, createForUser, updateForUser, deleteForUser };
