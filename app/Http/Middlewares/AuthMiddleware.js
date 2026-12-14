import jwt from 'jsonwebtoken';

const PUBLIC_ROUTES = [
  { method: 'POST', path: '/login' },
  { method: 'POST', path: '/users' },
  { method: 'GET',  path: '/metrics' },
];

const isPublicRoute = (method, path) =>
  PUBLIC_ROUTES.some((r) => r.method === method && r.path === path);

const clearAuthCookie = (response) => {
  response.cookie('auth_token', '', { maxAge: 0, httpOnly: true });
};

const AuthMiddleware = (request, response, next) => {
  if (isPublicRoute(request.method, request.path)) {
    next();
    return;
  }

  const token = request.cookies?.auth_token;

  if (!token) {
    response.status(401).json({ error: 'Token ausente' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    request.userId = decoded.id;
    next();
  } catch (error) {
    const isExpired = error instanceof jwt.TokenExpiredError;
    const message = isExpired ? 'Token expirado' : 'Token inválido';

    clearAuthCookie(response);
    response.status(401).json({ error: message });
  }
};

export default AuthMiddleware;
