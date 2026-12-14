import { recordHttpRequest, recordHttpDuration } from '../../Services/MetricsService.js';

const MetricsMiddleware = (request, response, next) => {
  const startAt = process.hrtime.bigint();

  response.on('finish', () => {
    const durationNs = process.hrtime.bigint() - startAt;
    const durationSeconds = Number(durationNs) / 1e9;

    const route = request.route?.path ?? request.path;
    const { method } = request;
    const { statusCode } = response;

    recordHttpRequest(method, route, statusCode);
    recordHttpDuration(method, route, statusCode, durationSeconds);
  });

  next();
};

export default MetricsMiddleware;
