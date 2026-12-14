import * as AuthService from '../../Services/AuthService.js';

const cookieOptions = {
  httpOnly: false,
  path: '/',
  sameSite: 'strict',
  maxAge: Number(process.env.JWT_EXPIRES_IN ?? 86400) * 1000,
};

const register = async (request, response) => {
  const user = await AuthService.register(request.body);
  response.status(201).json(user);
};

const login = async (request, response) => {
  const { token, user } = await AuthService.login(request.body);
  response.cookie('auth_token', token, cookieOptions);
  response.status(200).json({ token, user });
};

const logout = (_request, response) => {
  response.cookie('auth_token', '', { maxAge: 0, path: '/' });
  response.status(200).json({ message: 'Logout realizado com sucesso.' });
};

export { register, login, logout };
