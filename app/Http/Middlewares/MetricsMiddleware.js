import { recordHttpRequest } from '../../Services/MetricsService.js';

const MetricsMiddleware = (request, response, next) => {
  response.on('finish', () => {
    const route = request.route?.path ?? request.path;
    recordHttpRequest(request.method, route, response.statusCode);
  });

  next();
};

export default MetricsMiddleware;
