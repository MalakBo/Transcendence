.PHONY: all build certs up dev wait-db down restart ps install \
        backend frontend logs db-emit db-status db-migrate db-reset \
        db-init db-shell start stop clean fclean re

all: up

build: certs
	docker compose build

certs:
	@mkdir -p nginx/certs
	@if [ ! -f nginx/certs/localhost.key ] || [ ! -f nginx/certs/localhost.crt ]; then \
		openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
			-keyout nginx/certs/localhost.key \
			-out nginx/certs/localhost.crt \
			-subj "/CN=localhost" \
			-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"; \
	fi

up: build
	$(MAKE) db-migrate
	docker compose up -d
	docker compose restart nginx

dev: build
	$(MAKE) db-migrate
	docker compose up

down:
	docker compose down

restart: down up

start:
	docker compose start

stop:
	docker compose stop

ps:
	docker compose ps

backend:
	docker compose up --build backend

frontend:
	docker compose up --build frontend

logs:
	docker compose logs -f

install: build

wait-db:
	docker compose up -d database
	@until docker compose exec -T database sh -c \
		'pg_isready -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"' \
		> /dev/null 2>&1; do \
		echo "Waiting for PostgreSQL..."; \
		sleep 2; \
	done
	@echo "PostgreSQL is ready!"

db-emit:
	docker compose run --rm --no-deps backend npx prisma contract emit

db-status: wait-db
	docker compose run --rm --no-deps backend npx prisma migration status

db-migrate: wait-db
	docker compose run --rm --no-deps backend npx prisma db migrate

db-init: db-emit db-migrate

db-reset:
	docker compose down -v
	$(MAKE) db-migrate

db-shell:
	docker compose exec database sh -c \
		'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

clean: down
	rm -rf nginx/certs

fclean:
	docker compose down --rmi local --remove-orphans
	rm -rf nginx/certs

re: fclean
	$(MAKE) all
