import { NextResponse } from 'next/server';
import { register } from 'prom-client';
import { trackApiMetrics } from '../../lib/metrics';

export async function GET() {
  const startTime = Date.now();

  try {
    const metrics = await register.metrics();
    trackApiMetrics('GET', '/api/metrics', 200, Date.now() - startTime);
    return new NextResponse(metrics, {
      headers: {
        'Content-Type': register.contentType,
      },
    });
  } catch (error) {
    console.error('Metrics collection error:', error);
    trackApiMetrics('GET', '/api/metrics', 500, Date.now() - startTime);
    return NextResponse.json({ error: 'Failed to collect metrics' }, { status: 500 });
  }
}