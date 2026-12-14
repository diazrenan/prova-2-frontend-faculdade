import createCrudApi from './createCrudApi.js';
import type { Address, AddressCreate, AddressUpdate } from '../types/models.js';

export const addressApi = createCrudApi<Address, AddressCreate, AddressUpdate>('/me/addresses');
