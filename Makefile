.DEFAULT_GOAL := dev
.PHONY: dev backend frontend db

# Start Postgres and Redis, then both dev servers. Ctrl+C stops the servers.
dev: db
	@$(MAKE) --no-print-directory -j2 backend frontend

backend:
	@cd backend && npm run start:dev

frontend:
	@cd frontend && npm run dev

# Start Postgres and Redis and wait until they accept connections.
db:
	@cd backend && docker compose up -d --wait
