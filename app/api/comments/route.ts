import { NextRequest, NextResponse } from 'next/server';
import { pool } from '../../lib/db';
import { renderMarkdown } from '../../lib/markdown';
import { metrics, trackApiMetrics, detectXSS } from '../../lib/metrics';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const { searchParams } = new URL(request.url);
  const comment = searchParams.get('comment');

  try {
    if (comment) {
      // Track XSS detection
      if (detectXSS(comment)) {
        metrics.xssAttemptsTotal.inc();
      }

      // VULNERABILITY: Direct injection without escaping
      const html = `
        <!DOCTYPE html>
        <html>
        <head><title>Comment</title></head>
        <body>
          <h1>User Comment</h1>
          <div>${comment}</div>
        </body>
        </html>
      `;

      trackApiMetrics('GET', '/api/comments', 200, Date.now() - startTime);
      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html',
        },
      });
    }

    // Return list of all comments with rendered Markdown
    const result = await pool.query(
      'SELECT id, content, "createdAt" FROM "Comment" ORDER BY "createdAt" DESC'
    );

    // Ajouter le contenu rendu en Markdown pour chaque commentaire
    const commentsWithRendered = result.rows.map(comment => ({
      ...comment,
      renderedContent: renderMarkdown(comment.content)
    }));

    trackApiMetrics('GET', '/api/comments', 200, Date.now() - startTime);
    return NextResponse.json(commentsWithRendered);
  } catch (error) {
    console.error('Database error:', error);
    trackApiMetrics('GET', '/api/comments', 500, Date.now() - startTime);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { content } = await request.json();

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      trackApiMetrics('POST', '/api/comments', 400, Date.now() - startTime);
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    // Track XSS detection
    if (detectXSS(content)) {
      metrics.xssAttemptsTotal.inc();
    }

    const result = await pool.query(
      'INSERT INTO "Comment" (content) VALUES ($1) RETURNING id, content, "createdAt"',
      [content.trim()]
    );

    // Track comment creation
    metrics.commentsCreatedTotal.inc();

    trackApiMetrics('POST', '/api/comments', 200, Date.now() - startTime);
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Database error:', error);
    trackApiMetrics('POST', '/api/comments', 500, Date.now() - startTime);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}