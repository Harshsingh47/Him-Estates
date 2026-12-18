const startedAt = Date.now();

const metrics = {
  totalRequests: 0,
  status2xx: 0,
  status4xx: 0,
  status5xx: 0,
  rateLimitHits: 0,
  slowRequests: 0,
  recentErrors: [],
};

export function recordRequestMetric({ status, durationMs, method, path, requestId }) {
  metrics.totalRequests += 1;
  if (status >= 500) metrics.status5xx += 1;
  else if (status >= 400) metrics.status4xx += 1;
  else metrics.status2xx += 1;

  if (status === 429) metrics.rateLimitHits += 1;
  if (durationMs > 1000) metrics.slowRequests += 1;

  if (status >= 500) {
    metrics.recentErrors.unshift({
      timestamp: new Date().toISOString(),
      requestId,
      method,
      path,
      status,
      durationMs,
    });
    if (metrics.recentErrors.length > 20) {
      metrics.recentErrors.length = 20;
    }
  }
}

export function getRuntimeMetrics() {
  const mem = process.memoryUsage();
  return {
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    memoryRssMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
    ...metrics,
  };
}
