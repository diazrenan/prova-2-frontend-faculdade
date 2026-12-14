import * as AuthService from '../../Services/AuthService.js';

const cookieOptions = {
  httpOnly: false,
  path: '/',
  sameSite: 'strict',
  maxAge: Number(process.env.JWT_EXPIRES_IN ?? 86400) * 1000,
};

const register = async (request, response, next) => {
  try {
    const user = await AuthService.register(request.body);
    return response.status(201).json(user);
  } catch (error) {
    return next(error);
  }
};

const login = async (request, response, next) => {
  try {
    const { token, user } = await AuthService.login(request.body);
    response.cookie('auth_token', token, cookieOptions);
    return response.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
};

const logout = (_request, response) => {
  response.cookie('auth_token', '', { maxAge: 0, path: '/' });
  return response.status(200).json({ message: 'Logout realizado com sucesso.' });
};

export { register, login, logout };
