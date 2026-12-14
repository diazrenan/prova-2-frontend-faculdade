import clientApi from './clientApi.js';
import type { User, UserUpdate } from '../types/models.js';

export const getMe = async (): Promise<User> => {
  const response = await clientApi.get<User>('/me');
  return response.data;
};

export const updateMe = async (payload: UserUpdate): Promise<User> => {
  const response = await clientApi.put<User>('/me', payload);
  return response.data;
};

export const uploadPicture = async (file: File): Promise<User> => {
  const formData = new FormData();
  formData.append('picture', file);

  const response = await clientApi.post<User>('/me/picture', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const fetchMyPictureBlob = async (): Promise<Blob> => {
  const response = await clientApi.get<Blob>('/me/picture', {
    responseType: 'blob',
  });
  return response.data;
};
