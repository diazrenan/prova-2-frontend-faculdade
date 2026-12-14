import { register } from '../../Services/MetricsService.js';

const index = async (_request, response) => {
  const metrics = await register.metrics();
  response.set('Content-Type', register.contentType);
  response.status(200).send(metrics);
};

export { index };
