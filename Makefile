.PHONY: all build up dev wait-db down restart ps install backend frontend logs \
	db-emit db-status db-migrate db-reset db-init db-shell \
	start stop clean fclean re

all: dev

build:
	mkdir -p nginx/certs
	openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout nginx/certs/localhost.key \
		-out nginx/certs/localhost.crt \
		-subj "/CN=localhost" \
		-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
	docker compose build

up: build db-migrate
	docker compose up -d -V
	docker compose restart nginx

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
	docker compose run --rm backend npx prisma db migrate

db-reset:
	docker compose down -v
	docker compose up -d database
	docker compose run --rm backend npx prisma db migrate

db-init: db-emit db-migrate

db-shell:
	docker compose exec database sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

start:
	docker compose start

stop:
	docker compose stop

clean: down

fclean: down
	docker compose down --rmi local --remove-orphans

re: fclean
	$(MAKE) all
