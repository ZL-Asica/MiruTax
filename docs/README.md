# MiruTax Docs

- [Product Roadmap](product-roadmap.md)
- [Versioned Backlog](versioned-backlog.md)

This folder captures the implementation direction for MiruTax before feature work expands. The roadmap is intentionally opinionated around the current stack in this repository:

- TanStack Start for the full-stack app shell
- Better Auth for authentication and sessions
- Cloudflare Workers runtime
- Cloudflare D1 as the primary relational database
- Drizzle ORM and Drizzle Kit for schema management and typed queries

The roadmap should be treated as a living product and engineering contract. Update it when scope, sequencing, or tax-domain assumptions change.
The backlog should be treated as the release tracker. Update it when a branch
finishes a slice or when version scope changes.
