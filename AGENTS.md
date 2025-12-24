# AGENTS.md - Coding Guidelines for demo-next-security

## Commands
- **Build**: `npm run build` (Next.js production build)
- **Dev**: `npm run dev` (development server)
- **Lint**: `npm run lint` (ESLint with Next.js rules)
- **Start**: `npm run start` (production server)
- **Test**: `./test.sh` (custom test script for API and XSS validation)
- **Docker**: `docker-compose up` (start all services: app, postgres, prometheus, grafana)

## Database
- **PostgreSQL**: Direct connection using `pg` library
- **Connection**: Configured via `DATABASE_URL` environment variable
- **Schema**: Simple Comment table with id, content, createdAt
- **Migrations**: Manual table creation (no ORM migrations)
- **Markdown Rendering**: Server-side rendering with `marked` library

## Monitoring
- **Prometheus**: Metrics collection at `/api/metrics`
- **Grafana**: Dashboard visualization at `http://localhost:3001`
- **Metrics**: API requests, comments created, XSS attempts, response times, endpoint tracking
- **Dashboard**: 6 panels including endpoint access table (provisioned from files)
- **Configuration**: Dashboard defined in `docker/grafana/provisioning/dashboards/`
- **Scraping**: Every 5 seconds via Prometheus

## Security Features (Intentionally Vulnerable)
- **XSS via Direct HTML**: Legacy endpoint `/api/comments?comment=<script>`
- **XSS via Markdown**: HTML allowed in Markdown rendering
- **XSS Vectors**: Scripts in bold text, malicious images, dangerous links
- **No Sanitization**: Raw HTML rendering for educational purposes

## Code Style
- **TypeScript**: Strict mode enabled, target ES2017
- **Imports**: Named imports for Next.js, type imports for metadata
- **Components**: Functional components with proper TypeScript typing
- **Props**: Use `Readonly<{children: React.ReactNode}>` pattern
- **Styling**: Tailwind CSS with dark mode support
- **Path Aliases**: `@/*` for root directory imports
- **JSX**: React JSX syntax (not TSX extension needed)
- **Error Handling**: Follow Next.js patterns, no custom error boundaries yet
- **Naming**: camelCase for variables/functions, PascalCase for components
- **Database**: Direct SQL queries with parameterized statements
- **Markdown**: Server-side rendering with HTML allowed (vulnerable)</content>
<parameter name="filePath">/home/faroke/Projects/demo-next-security/AGENTS.md