import { collectDefaultMetrics, Gauge, Counter, Histogram } from 'prom-client';

// Collect default metrics (CPU, memory, etc.)
collectDefaultMetrics({ prefix: 'nextjs_' });

// Store for tracking unique endpoints
const endpointStore = new Set<string>();

// Custom metrics for the application
export const metrics = {
  // Counter for API requests
  apiRequestsTotal: new Counter({
    name: 'nextjs_api_requests_total',
    help: 'Total number of API requests',
    labelNames: ['method', 'endpoint', 'status'],
  }),

  // Counter for comments created
  commentsCreatedTotal: new Counter({
    name: 'nextjs_comments_created_total',
    help: 'Total number of comments created',
  }),

  // Gauge for active connections
  activeConnections: new Gauge({
    name: 'nextjs_active_connections',
    help: 'Number of active connections',
  }),

  // Histogram for API response times
  apiResponseTime: new Histogram({
    name: 'nextjs_api_response_time_seconds',
    help: 'API response time in seconds',
    labelNames: ['method', 'endpoint'],
    buckets: [0.1, 0.5, 1, 2, 5],
  }),

  // Counter for XSS attempts detected
  xssAttemptsTotal: new Counter({
    name: 'nextjs_xss_attempts_total',
    help: 'Total number of potential XSS attempts detected',
  }),

  // Gauge for tracking unique endpoints accessed
  endpointsAccessed: new Gauge({
    name: 'nextjs_endpoints_accessed',
    help: 'List of unique endpoints that have been accessed (1 = accessed, 0 = not accessed)',
    labelNames: ['endpoint'],
  }),

  // Gauge for total unique endpoints count
  uniqueEndpointsTotal: new Gauge({
    name: 'nextjs_unique_endpoints_total',
    help: 'Total number of unique endpoints accessed',
  }),
};

// Middleware to track API metrics
export function trackApiMetrics(method: string, endpoint: string, status: number, duration: number) {
  metrics.apiRequestsTotal.inc({ method, endpoint, status: status.toString() });
  metrics.apiResponseTime.observe({ method, endpoint }, duration / 1000);

  // Track unique endpoints accessed
  if (!endpointStore.has(endpoint)) {
    endpointStore.add(endpoint);
    metrics.endpointsAccessed.set({ endpoint }, 1);
    metrics.uniqueEndpointsTotal.set(endpointStore.size);
  }
}

// Function to detect potential XSS in content
export function detectXSS(content: string): boolean {
  const xssPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
  ];

  return xssPatterns.some(pattern => pattern.test(content));
}

// Function to get list of accessed endpoints
export function getAccessedEndpoints(): string[] {
  return Array.from(endpointStore);
}

// Function to reset endpoint tracking (useful for testing)
export function resetEndpointTracking(): void {
  endpointStore.clear();
  metrics.uniqueEndpointsTotal.set(0);
  // Note: Individual endpoint gauges would need to be reset separately if needed
}