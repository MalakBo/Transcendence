*This project has been created as part of the 42 curriculum by mbouyi, fbenjama, hes-saou, bessabri, nbenhssi.*

# Event Meet · ft_transcendence

## Description

Event Meet connects event organizers with local service providers. An organizer planning a wedding can publish the date, location, guest count and budget, then compare photographers by price and location. A photographer can also find the event and propose a service. Either way, the booking links one service to one event, so both people can follow the same request.

Users can exchange messages, manage friendships and receive live updates. Administrators manage accounts from a separate view.

## Instructions

### Prerequisites

Install Git, GNU Make, Docker Engine with Docker Compose v2 (or Docker Desktop), and OpenSSL 1.1.1 or later with support for `-addext`. Start Docker and make sure host ports 4430, 8080 and 5433 are free. Docker supplies Node.js 22, PostgreSQL 17 and Nginx.

### Start a local instance

1. Clone the repository and enter the directory containing the Makefile. Replace the URL below with your repository URL.

   ```sh
   git clone <repository-url> transcendence
   cd transcendence
   cp .env.example .env
   ```

2. Edit the root `.env` before starting the containers. Keep it out of Git.

   | Setting | Local configuration |
   | --- | --- |
   | `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Choose a PostgreSQL user, password and database name. A random hexadecimal password works directly in the connection URL. |
   | `DATABASE_URL` | For host tools, use `postgresql://USER:PASSWORD@localhost:5433/DATABASE` with the values above. Compose builds the backend URL using `database:5432`. |
   | `JWT_SECRET` | Generate a separate secret with `openssl rand -hex 32`. |
   | `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Set a name, a valid unused email and a unique password of at least eight characters for the initial administrator. |
   | `FRONTEND_URL` | Use `https://localhost:4430`. |
   | `PORT`, `NODE_ENV` | Keep the example defaults. Compose sets the internal API port to 3000 and runs in development mode. |

3. From the repository root, run the full startup sequence.

   ```sh
   make dev
   ```

   Make generates a self-signed localhost certificate, builds the images, waits for PostgreSQL, applies migrations and starts the stack in the foreground. The backend seeds service categories and creates the administrator if absent.

4. Open [Event Meet](https://localhost:4430). A browser warning is expected for the locally generated certificate. Verify that the address is your local instance. In another terminal, run `make ps` and `make db-status`. Check that database, backend, frontend and nginx are running and migrations are current.

### Try a booking

Use two separate browser profiles so the accounts have independent sessions.

1. Register a provider at [Sign up](https://localhost:4430/profile/signup). Open **My provider profile** at `/providers/me`, add business details and create an active service with a category and price.
2. Register an organizer in the other profile. Create an event at `/create-event`, then find the service at `/services`. Filter by category or location and request it for the event.
3. Open `/bookings` as the provider and respond. Check the updated status and notification in the organizer session. For the reverse flow, a provider can browse `/events` and propose a service.
4. Send a friend request, accept it from the other account and exchange messages in `/chat`. Sign in as the seeded administrator separately to inspect `/admin/users`.

The [Privacy Policy](https://localhost:4430/privacy-policy) and [Terms of Service](https://localhost:4430/terms-of-service) are public.

### Maintenance

| Command | Purpose |
| --- | --- |
| `make logs` | Follow service logs. For a 502 response, check whether the backend and frontend have finished starting. |
| `make db-migrate` | Apply pending database migrations. |
| `make db-emit` | Regenerate Prisma contract files after schema changes. |
| `make down` | Stop and remove containers and local certificates. Named database and upload volumes persist. |

If the admin account is missing, check the backend logs for seed validation errors. Changing the seed password in `.env` leaves an existing administrator’s password unchanged.

## Team Information

| 42 login | Role | Main responsibilities |
| --- | --- | --- |
| mbouyi | Technical Lead & Full-stack Developer | Provider profiles, services, landing page and analytics |
| fbenjama | Product Manager & Full-stack Developer | Organizer profiles and events |
| hes-saou | Product Owner & Full-stack Developer | Authentication, friendships and initial admin seeding |
| bessabri | Product Manager & Full-stack Developer | Booking workflow and user administration |
| nbenhssi | Technical Lead & Full-stack Developer | Chat, presence and notifications |

## Project Management

We used **Discord** and **WhatsApp** to coordinate meetings, share progress and discuss technical issues. We used **Notion** to assign tasks and track their status.

Work was divided by feature across the React frontend and Express backend. Git branches such as `feature/provider-profiles`, `event`, `auth`, `booking_branch` and `feature/chat` separated development work. The team integrated changes into `main` and used commit history to track changes across shared routes, database models and UI components.

## Technical Stack

| Layer | Technology and rationale |
| --- | --- |
| Frontend | React and JSX compose pages from reusable components. React Router separates public and role-specific views. Vite runs the development server. Tailwind CSS and Lucide icons keep controls visually consistent. |
| Backend | Node.js 22 and Express group REST endpoints by feature. Middleware checks authentication and permissions before controllers handle requests. |
| Live updates | Socket.IO delivers messages, presence changes and notifications while users keep the page open. |
| Data | PostgreSQL 17 supports foreign keys, unique constraints and decimal prices. Prisma provides a shared schema, migrations and a database client. |
| Deployment | Nginx exposes the UI, API and socket traffic through one HTTPS origin. Docker Compose (`compose.yaml`) connects the four services and preserves database and upload data in named volumes. |

## Database Schema

The [Prisma contract](backend/src/prisma/contract.prisma) defines ten models. Each uses a UUID stored as a `String` primary key. The diagram shows the main relationships. A conversation references two users, and a friendship records the direction of the request.

[![Event Meet database schema showing ten models and their relationships](docs/database-schema.webp)](docs/database-schema.webp)

Select the diagram to view it at full size. **PK** means primary key, **FK** means foreign key and **UK** means unique key.

| Model | Key fields and relationships |
| --- | --- |
| User | Unique `email String`, `password String` (hash), `role Role`, `isActive Boolean` |
| ProviderProfile | Unique `userId String` links one account to its business name, location, logo and cover |
| ServiceCategory | Unique `name String` shared by multiple services |
| ProviderService | `providerId String` references the profile, `categoryId String` references the category, `price Decimal`, `pricingType PricingType`, `isActive Boolean` |
| Event | `organizerId String` references User, `eventDate DateTime`, `guestCount Int`, `budget Decimal`, `images String[]`, `services String[]` |
| Booking | `eventId String`, `providerServiceId String`, `initiatedBy BookingInitiator`, `status BookingStatus`|
| Conversation | `userLowId String` and `userHighId String` identify the two participants in a consistent order |
| Message | `conversationId String`, `senderId String`, `content String`, `isRead Boolean`, `createdAt DateTime` |
| Friendship | `senderId String` and `receiverId String` reference users, `status FriendshipStatus` tracks the request |
| Notification | `recipientId String`, `actorId String`, `action NotificationAction`, `entityType String`, `entityId String`, `isRead Boolean` |

## Features List

| Feature | What users can do | Contributors |
| --- | --- | --- |
| Landing and navigation | Explore both roles, sign up, log in and reach the relevant workspace | mbouyi, hes-saou |
| Accounts and friendships | Maintain account details and avatars, view profiles, manage friend requests and see online friends | hes-saou, nbenhssi |
| Provider workspace | Edit a business profile, upload a logo and cover, manage services, categories and service photos | mbouyi |
| Organizer workspace | Edit an organizer profile and create, view, update or delete events with dates, budgets, guest counts and images | fbenjama |
| Discovery | Browse services or events, search, filter, sort and move between pages | mbouyi, fbenjama |
| Bookings | Request or offer a service, review pending requests and track accepted, rejected bookings | bessabri |
| Real-time messaging | Exchange private messages and track read status | nbenhssi |
| Notifications | Receive live alerts, review earlier notifications and mark them as read | nbenhssi |
| Activity insights | Review booking counts and the acceptance rate on profile pages | mbouyi |
| Administration | List, create, inspect, edit, deactivate and delete user accounts | bessabri |
| Admin initialization | Create the initial administrator from environment variables on startup | hes-saou |

## Modules

The team selected **five major modules and five minor modules** for a potential **15 points** (5 × 2 + 5 × 1). At least 14 points must be validated during evaluation.

| Module | Points | Implementation and purpose | Contributors |
| --- | ---: | --- | --- |
| Major · Frontend and backend frameworks | 2 | React renders role-specific pages. Express handles API requests from those pages, from submitting a form to retrieving the saved record. | All five |
| Major · Real-time features | 2 | Socket.IO delivers messages and updates online status as users connect and disconnect. | nbenhssi |
| Major · User interaction | 2 | Users can visit profiles, send friend requests and discuss a booking in a private conversation. | hes-saou, nbenhssi, mbouyi, fbenjama |
| Major · Standard user management and authentication | 2 | Registration, login and logout control account access. Users can edit profiles, update avatars and see which friends are online. | hes-saou, nbenhssi, mbouyi, fbenjama |
| Major · Advanced permissions | 2 | Role checks restrict user management to administrators. bessabri implemented account CRUD and hes-saou seeded the first administrator. | bessabri, hes-saou |
| Minor · ORM | 1 | Prisma defines relationships and provides a shared database client. Migrations keep the database structure consistent across installations. | All five |
| Minor · Notifications | 1 | Stored alerts identify who created, updated or deleted a record. Read status lets users catch up on missed activity. | nbenhssi |
| Minor · Design system | 1 | The [shared UI](frontend/src/components/ui) uses a [common theme](frontend/src/index.css) for buttons, inputs, labels, cards, avatars, badges, dialogs, selects, tabs and text areas. | All five |
| Minor · Advanced search | 1 | Users combine keywords, location, category and price filters, then sort and page through matching services. | mbouyi, bessabri |
| Minor · Activity analytics | 1 | The dashboard shows booking totals and the percentage of accepted requests among accepted and rejected requests. It displays N/A until the first decision. | mbouyi |

## Individual Contributions

- **mbouyi** implemented the provider models, API, profile forms, service management, image handling, discovery pages and landing page. Shared insights handle an empty booking history.
- **fbenjama** built organizer profiles, event forms and event CRUD endpoints. Ownership checks keep edits tied to the organizer who created the event.
- **hes-saou** implemented initial admin seeding, account access, authentication middleware and friendship workflows. 
- **bessabri** built booking requests, status handling and the admin user interface and API. Recording who initiated a booking lets the same model represent an organizer’s request and a provider’s offer.
- **nbenhssi** implemented conversations, live messages, presence and notifications. Storing messages and read states alongside socket delivery lets users return to earlier conversations after reconnecting.

## Resources

- [42 project subject](https://cdn.intra.42.fr/pdf/pdf/199868/en.subject.pdf) — module criteria and evaluation requirements.
- [React](https://react.dev/learn), [Vite](https://vite.dev/guide/) and [Tailwind CSS](https://tailwindcss.com/docs) — components, development tooling and styling.
- [Express](https://expressjs.com/en/guide/routing.html) and [Socket.IO](https://socket.io/docs/v4/) — HTTP routing and real-time communication.
- [PostgreSQL 17](https://www.postgresql.org/docs/17/) and [Prisma](https://www.prisma.io/docs/) — relational modeling and database access.
- [Docker Compose](https://docs.docker.com/compose/) and [Nginx](https://nginx.org/en/docs/) — container networking and reverse proxy configuration.

## Use of AI

We used AI tools to support development, testing, documentation and content creation.

**ChatGPT**

- Understanding technical concepts and troubleshooting errors.
- Structuring the documentation and improving explanations.

**Claude**

- **Testing support** included identifying test scenarios, edge cases and validation strategies.
- **Security analysis** included reviewing potential vulnerabilities and security best practices.

**AI-generated content**

AI tools were also used to support content creation:

- **Text generation:** producing and refining text, descriptions and informational material.
- **Image generation:** creating visual assets and illustrative images used in the application.
