.DEFAULT_GOAL := dev
.PHONY: dev backend frontend db

# Start the database, then both dev servers. Ctrl+C stops the servers.
dev: db
	@$(MAKE) --no-print-directory -j2 backend frontend

backend:
	@cd backend && npm run start:dev

frontend:
	@cd frontend && npm run dev

# Start Postgres and wait until it accepts connections.
db:
	@cd backend && docker compose up -d --wait
