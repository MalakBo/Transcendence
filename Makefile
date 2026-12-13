.PHONY: all build up down restart ps logs install dev backend frontend \
        db-emit db-status db-shell db-migrate db-init wait-db

all: dev

build:
	mkdir -p nginx/certs
	openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout nginx/certs/localhost.key \
		-out nginx/certs/localhost.crt \
		-subj "/CN=localhost" \
		-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
	docker compose build

up: build

	docker compose up -d --build

dev: build
	docker compose up -d database
	@$(MAKE) wait-db
	@$(MAKE) db-migrate
	docker compose up

wait-db:
	@until docker compose exec -T database pg_isready -U "$${DB_USER}" -d "$${DB_NAME}" > /dev/null 2>&1; do \
		echo "Waiting for PostgreSQL..."; \
		sleep 2; \
	done
	@echo "PostgreSQL is ready!"

down:
	docker compose down
	rm -rf nginx/certs

restart:
	docker compose down
	$(MAKE) dev

ps:
	docker compose ps

install: build

backend:
	docker compose up --build backend

frontend:
	docker compose up --build frontend

logs:
	docker compose logs -f

db-emit:
	docker compose run --rm backend npx prisma contract emit

db-status:
	docker compose run --rm backend npx prisma migration status

db-migrate:
	docker compose up -d database
	docker compose run --rm backend npx prisma db init

db-reset:
	docker compose down -v
	docker compose up -d database
	docker compose run --rm backend npx prisma db migrate

db-init: db-emit db-migrate

test:
	./backend/tests/test-friendship.sh

db-shell:
	docker compose exec database sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_NAME"'