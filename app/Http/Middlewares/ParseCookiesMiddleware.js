const ParseCookiesMiddleware = (request, response, next) => {
  request.cookies = {};

  const cookieHeader = request.headers.cookie;

  if (!cookieHeader) {
    next();
    return;
  }

  for (const pair of cookieHeader.split(';')) {
    const [rawKey, ...rest] = pair.split('=');
    const key = rawKey.trim();
    const value = decodeURIComponent(rest.join('=').trim());

    if (!key) continue;

    request.cookies[key] = value;
  }

  next();
};

export default ParseCookiesMiddleware;
