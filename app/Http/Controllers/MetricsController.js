import { register } from '../../Services/MetricsService.js';

const index = async (_request, response, next) => {
  try {
    const metrics = await register.metrics();
    response.set('Content-Type', register.contentType);
    return response.status(200).send(metrics);
  } catch (error) {
    return next(error);
  }
};

export { index };
