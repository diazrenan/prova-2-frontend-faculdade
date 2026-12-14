import { Registry, collectDefaultMetrics, Counter, Histogram } from 'prom-client';

const register = new Registry();

collectDefaultMetrics({ register });

const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total de requisições HTTP recebidas',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
});

const httpRequestDurationSeconds = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições HTTP em segundos',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

const cacheHitsTotal = new Counter({
  name: 'cache_hits_total',
  help: 'Total de acertos no cache',
  registers: [register],
});

const cacheMissesTotal = new Counter({
  name: 'cache_misses_total',
  help: 'Total de erros no cache',
  registers: [register],
});

const jobsDispatchedTotal = new Counter({
  name: 'jobs_dispatched_total',
  help: 'Total de jobs despachados para a fila',
  labelNames: ['queue'],
  registers: [register],
});

const recordHttpRequest = (method, route, status) => {
  httpRequestsTotal.inc({ method, route, status: String(status) });
};

const recordHttpDuration = (method, route, status, durationSeconds) => {
  httpRequestDurationSeconds.observe(
    { method, route, status: String(status) },
    durationSeconds,
  );
};

const recordCacheHit = () => {
  cacheHitsTotal.inc();
};

const recordCacheMiss = () => {
  cacheMissesTotal.inc();
};

const recordJobDispatched = (queue) => {
  jobsDispatchedTotal.inc({ queue });
};

export {
  register,
  recordHttpRequest,
  recordHttpDuration,
  recordCacheHit,
  recordCacheMiss,
  recordJobDispatched,
};
