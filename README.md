*This project has been created as part of the 42 curriculum by mbouyi, fbenjama, hes-saou, bessabri, nbenhssi.*

# Event Meet · ft_transcendence

> **Plan • Book • Celebrate.** One place where events find their professionals, and professionals find their events.

## Description

### The problem

Behind every wedding, birthday or conference there is a photographer, a caterer, a venue, a DJ. Finding them often means scattered recommendations, phone calls and message threads where prices, dates and answers get lost. Providers have the opposite problem: they have the talent, but they wait for clients to discover them.

### Our idea

**Event Meet is a two-way marketplace for events.** Most directories only let the client search. Here, both sides can make the first move:

- **Organizers** publish an event with its date, location, guest count, budget and the services it needs. They compare providers by category, location and price, then **request** a service.
- **Providers** showcase their services and photos. They browse published events by location, budget and requested service, then **offer** their own service for the ones that fit.

Both paths lead to the same place: a **booking** that links one service to one event. Whoever receives the request accepts or rejects it, and the sender is notified live.

```mermaid
flowchart LR
    O["Organizer<br/>publishes an event"] -- "requests a service" --> B(["Booking<br/>one event + one service"])
    P["Provider<br/>publishes a service"] -- "offers a service" --> B
    B -- "accepted or rejected" --> N["Live notification<br/>to the sender"]
```

### What makes it different

- **Opportunity in both directions.** A provider is not just a listing waiting for a click, and an organizer can receive offers without searching.
- **From discovery to conversation in one app.** Search, booking, friendships, private chat and notifications share one account and one interface.
- **Trust before chat.** Private messaging opens only once a friend request between an organizer and a provider is accepted.
- **Clear responsibilities.** You cannot answer your own request, act on someone else's event or service, or send a duplicate while a request is still active.
- **Useful feedback.** Profiles turn booking history into insights: totals, acceptance rate and activity over the last six months.

### Three roles

| Role | Workspace |
| --- | --- |
| **Organizer** | Creates events, discovers services, sends requests and answers offers |
| **Provider** | Manages a business profile and services, discovers events, sends offers and answers requests |
| **Administrator** | Manages user accounts from a separate, restricted view |

## Instructions

### Prerequisites

- Git and GNU Make
- Docker Engine with Docker Compose v2 (or Docker Desktop), running
- OpenSSL 1.1.1 or later, used to generate the local HTTPS certificate
- Free host ports **4430** (HTTPS) and **8080** (redirects to HTTPS)

Node.js 22, PostgreSQL 17 and Nginx run in containers, so you do not need to install them.

### Start the application

1. Clone the repository and create the environment file. Replace the URL with your repository URL.

   ```sh
   git clone <repository-url> transcendence
   cd transcendence
   cp .env.example .env
   ```

2. Edit `.env`. The example values are enough for a quick local trial, but replace the credentials and `JWT_SECRET` for anything else. Never commit this file.

   | Setting | Value |
   | --- | --- |
   | `DB_USER`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL credentials. Use letters and digits only, because they are inserted into a connection URL. `openssl rand -hex 16` generates a suitable password. |
   | `JWT_SECRET` | Secret that signs sessions. Generate it with `openssl rand -hex 32`. |
   | `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First administrator account. The password needs at least eight characters. |
   | `FRONTEND_URL` | Keep `https://localhost:4430`. |
   | `DATABASE_URL`, `PORT`, `NODE_ENV` | Keep the example values. Compose overrides them inside the backend container. |

3. Start everything with a single command.

   ```sh
   make
   ```

   This generates the certificate, builds the images, waits for PostgreSQL, applies the migrations and starts the four services in the background. The backend then creates the administrator and the 12 service categories.

4. Open **[https://localhost:4430](https://localhost:4430)**. The browser warns about the self-signed certificate, which is expected locally. If the page returns a 502 error, wait a few seconds for the services to finish starting.

> **`.env` must exist before you run `make`.** Without it, PostgreSQL has no password and cannot start, and the command keeps printing `Waiting for PostgreSQL...`. Press `Ctrl+C`, create the file, then run `make` again.

### Try a booking

Use two browser profiles so that each account keeps its own session.

1. **Provider:** [sign up](https://localhost:4430/profile/signup), open **Profile**, complete the business details and add a service with a category and a price.
2. **Organizer:** sign up in the other profile and create an event at `/create-event`. Find the service at `/services` with the filters, then request it for the event.
3. **Provider:** open `/bookings` and accept or reject the request. The organizer receives a live notification.
4. **Reverse the flow:** as the provider, open an event from `/events` and offer a service. This time the organizer decides.
5. **Chat:** send a friend request from the other user's profile, accept it at `/friends`, then start a conversation from `/friends/list`.
6. **Administrator:** sign in with the `ADMIN_*` credentials to manage accounts at `/admin/users`.

The [Privacy Policy](https://localhost:4430/privacy-policy) and [Terms of Service](https://localhost:4430/terms-of-service) are public.

### Useful commands

| Command | Purpose |
| --- | --- |
| `make` or `make up` | Build, migrate and start everything in the background |
| `make dev` | Same, with logs in the foreground |
| `make ps` / `make logs` | Show service status / follow logs |
| `make stop` / `make start` | Pause / resume the existing containers |
| `make down` | Remove the containers and keep the data |
| `make clean` | `make down`, and also delete the local certificate |
| `make fclean` | Remove containers, locally built images and the certificate. Data volumes are kept. |
| `make re` | `make fclean`, then a full rebuild and start |
| `make db-status` / `make db-migrate` | Check / apply database migrations |
| `make db-emit` | Regenerate the Prisma contract after a schema change |
| `make db-shell` | Open `psql` in the running database container |
| `make db-reset` | **Delete all data and uploads**, then recreate an empty database. Run `make` afterwards. |

### Troubleshooting

- **Database authentication fails after editing `.env`:** PostgreSQL keeps the credentials from its first start. Restore the old values, or run `make db-reset` if you can lose the data.
- **The administrator is missing:** run `make logs` and look for a `[seed]` message explaining which `ADMIN_*` value is invalid.
- **The administrator password did not change:** `ADMIN_PASSWORD` is only used when the account is first created.
- **`no config file was found` during migration:** Docker cannot see the project folder. With the Snap version of Docker, clone the project inside your home directory, not in `/tmp`.

## Team Information

| 42 login | Role | Main responsibilities |
| --- | --- | --- |
| mbouyi | Technical Lead & Full-stack Developer | Provider profiles, services, landing page and analytics |
| fbenjama | Full-stack Developer | Organizer profiles and events |
| hes-saou | Product Owner & Full-stack Developer | Authentication, friendships and initial admin seeding |
| bessabri | Product Manager & Full-stack Developer | Booking workflow and user administration |
| nbenhssi | Full-stack Developer | Chat, presence and notifications |


## Project Management
We used **Discord**, **Notion** and **WhatsApp** to organize our work and communicate.

- **Discord:** Our team had its own server, with a dedicated channel for each topic, such as pull requests, fixes and reports, diagrams and more. This kept discussions organized and easy to find.
- **Notion:** We used it to split roles, assign tasks, track their status and keep the project organized.
- **WhatsApp:** We had a group reserved for urgent issues that needed a quick response.

### Git Workflow

We organized development **by feature**, across both the React frontend and the Express backend.

**Each feature had its own branch**, so we could work in parallel without disturbing each other's code:

| Branch | Purpose |
|---|---|
| `auth` | Authentication |
| `feature/provider-profiles` | Provider profiles |
| `event` | Events |
| `booking_branch` | Bookings |
| `feature/chat` | Chat |

Once ready, each feature was **merged into `main`**. The **commit history** helped us track changes to the parts we shared: routes, database models and UI components.


## Technical Stack

| Layer | Technology | Why we chose it |
| --- | --- | --- |
| Frontend | React 19, React Router 7, Vite 8 | Reusable components, and routes separated by role |
| Interface | Tailwind CSS 4, Radix UI and shadcn components, Lucide icons | Accessible building blocks styled by one shared theme |
| Backend | Node.js 22, Express 5 | One module per feature, with middleware for authentication, roles and validation... |
| Real time | Socket.IO 4 | One authenticated connection for messages, presence and notifications |
| Database | PostgreSQL 17 | The data is relational: foreign keys, unique constraints |
| ORM | Prisma 8  | One schema for the models, versioned migrations and the database client |
| Security | bcrypt, JSON Web Tokens | Hashed passwords, and sessions stored in cookies |
| Infrastructure | Docker Compose, Nginx | Four services behind a single HTTPS origin, with named volumes for data and uploads |

### Architecture

```mermaid
flowchart LR
    Browser -- "HTTPS / WSS :4430" --> Nginx
    Nginx -- "/" --> Frontend["React + Vite"]
    Nginx -- "/auth, /api, /uploads" --> API["Express API"]
    Nginx -- "/socket.io" --> IO["Socket.IO"]
    subgraph Backend
        API
        IO
    end
    Backend --> DB[("PostgreSQL 17")]
    API --> Uploads[("Uploads volume")]
```

Only Nginx is exposed to the host. The database is reachable only from the Docker network.

```text
.
├── backend/
│   ├── migrations/        Versioned database migrations
│   └── src/
│       ├── modules/       auth, admin, bookings, chat, events, friendship,
│       │                  notifications, organisers, presence, providers
│       ├── middleware/    Authentication, roles, validation, uploads, errors
│       └── prisma/        Schema and database client
├── frontend/src/
│   ├── app/               Routes and access guards
│   ├── components/        Layout and shared UI
│   └── features/          One folder per feature
├── nginx/file.conf        HTTPS reverse proxy
├── compose.yaml
└── Makefile
```

## Database Schema

The [Prisma schema](backend/src/prisma/contract.prisma) defines ten models, each with a UUID primary key stored as a `String`.

```mermaid
erDiagram
    User ||--o| ProviderProfile : "has (provider)"
    User ||--o{ Event : "organizes"
    User ||--o{ Friendship : "sends / receives"
    User ||--o{ Conversation : "takes part in"
    User ||--o{ Message : "sends"
    User ||--o{ Notification : "receives"
    ProviderProfile ||--o{ ProviderService : "offers"
    ServiceCategory ||--o{ ProviderService : "classifies"
    Event ||--o{ Booking : "receives"
    ProviderService ||--o{ Booking : "is booked in"
    Conversation ||--o{ Message : "contains"
```

| Model | Key fields and relationships |
| --- | --- |
| User | Unique `email String`, `password String` (hash), `role Role` (`ORGANIZER`, `PROVIDER`, `ADMIN`), `isActive Boolean` |
| ProviderProfile | Unique `userId String` references User, `businessName String`, `location String`, optional logo, cover and website |
| ServiceCategory | Unique `name String`, shared by many services |
| ProviderService | `providerId String` and `categoryId String` references, `price Decimal`, `pricingType PricingType` (fixed, per hour, per guest or custom), `isActive Boolean` |
| Event | `organizerId String` references User, `eventDate DateTime`, `location String`, `guestCount Int`, `budget Decimal`, `images String[]`, `services String[]` (requested categories) |
| Booking | `eventId String` and `providerServiceId String` references, `initiatedBy BookingInitiator`, `status BookingStatus`, one optional message from each side |
| Conversation | `userLowId String` and `userHighId String`, unique together. These are logical references without a foreign key. |
| Message | `conversationId String` and `senderId String` references, `content String`, `createdAt DateTime` |
| Friendship | `senderId String` and `receiverId String` reference User, `status FriendshipStatus`, plus a unique ordered pair of users |
| Notification | `recipientId String` references User, `actorId String`, `action NotificationAction`, `entityType String`, `entityId String`, `message String`, `isRead Boolean` |


## Features List

| Feature | What users can do | Contributors |
| --- | --- | --- |
| Landing and navigation | Discover both roles, sign up, log in and reach the right workspace | mbouyi, hes-saou |
| Accounts | Register as an organizer or provider, log in and log out | hes-saou |
| Friendships and presence | Send, accept, decline or remove friendships between organizers and providers, and see which friends are online | hes-saou, nbenhssi |
| Provider workspace | Edit a business profile, upload a logo and cover, and manage services with a category, price and photo | mbouyi |
| Organizer workspace | Edit a profile with an avatar and cover, and create, view, update or delete events | fbenjama |
| Discovery | Search, filter, sort and page through services (organizers) or events (providers) | mbouyi |
| Bookings | Request or offer a service, and accept or reject with a message | bessabri |
| Real-time chat | Exchange private messages with friends and reopen earlier conversations | nbenhssi |
| Notifications | Custom notification system built around our business logic: live alerts for the actions that matter to organizers and providers, with history and read status | nbenhssi |
| Activity insights | See total, accepted and pending bookings, the acceptance rate and six months of activity | mbouyi |
| Administration | List, create, edit, deactivate and delete accounts | bessabri |
| Admin initialization | Create the first administrator from environment variables at startup | hes-saou |
| Legal pages | Read the Privacy Policy and Terms of Service without an account | bessabri |


## Modules

We selected **five major and five minor modules**, for a total of **15 points** (5 × 2 + 5 × 1). The project requires 14.

| Module | Points | Why and how | Contributors |
| --- | ---: | --- | --- |
| Major · Frontend and backend frameworks | 2 | React builds the role-specific pages and Express serves the API, with matching feature folders on both sides. | All five |
| Major · Real-time features | 2 | A booking answer or message loses value if it arrives late. Socket.IO delivers messages, notifications and presence, and handles connections and disconnections. | nbenhssi |
| Major · User interaction | 2 | A booking starts with trust. Users visit profiles, become friends and chat privately. | hes-saou, nbenhssi, mbouyi, fbenjama |
| Major · Standard user management and authentication | 2 | Users register, log in, edit their profile, upload an avatar or logo, and see which friends are online. | hes-saou, nbenhssi, mbouyi, fbenjama |
| Major · Advanced permissions | 2 | Three roles (organizer, provider, administrator), each with its own views and actions. The backend verifies the user's role on every protected request, and only administrators can manage accounts. | bessabri, hes-saou |
| Minor · ORM | 1 | Prisma defines the relationships, and its migrations give every installation the same database. | All five |
| Minor · Notifications | 1 | Users are alerted when friends create, update or delete events and services, and about booking and friendship activity. Alerts are stored, so nothing is missed offline. | nbenhssi |
| Minor · Design system | 1 | The [shared components](frontend/src/components/ui) (buttons, inputs, cards, dialogs, tabs and more) use one [theme](frontend/src/index.css) for colors and typography. | All five |
| Minor · Advanced search | 1 | Services can be filtered by keyword, location, category and price range, then sorted by price and paginated. | mbouyi |
| Minor · Activity analytics | 1 | Both roles see their booking totals, acceptance rate, six-month chart and requests from the last seven days. | mbouyi |

## Individual Contributions

- **mbouyi** built the provider side: profiles, service management, image handling, discovery pages, activity insights and the landing page. *Challenge:* combining several filters with pagination. The API applies every filter in the database query and fetches one extra row to know whether another page exists.
- **fbenjama** built the complete organizer experience, the organizer profile, event forms, event images and all event actions (create, view, update and delete). *Challenge:* protecting booked events during deletion. She handled and verified this case, so an event with bookings cannot be deleted, and every change checks ownership and validates inputs.
- **hes-saou** built registration, login, sessions, the authentication middleware, friendships and the first administrator setup. *Challenge:* splitting the application into roles. Organizers, providers and administrators each have their own views and actions.
- **bessabri** built the booking workflow, the administration interface, and the legal pages. *Challenge:* supporting requests from both sides. Recording the initiator lets one model handle both, and a decision only applies while the booking is still pending.
- **nbenhssi** built conversations, live messages, presence and notifications. *Challenge:* The server checks the session when a socket connects, and checks the friendship and account again for every message.

## Resources

### Frontend
- [React](https://react.dev/learn), [Vite](https://vite.dev/guide/) and [Tailwind CSS](https://tailwindcss.com/docs): components, development tooling and styling.

### Backend and real-time
- [Node.js](https://nodejs.org/docs/latest/api/): JavaScript runtime.
- [Express](https://expressjs.com/en/guide/routing.html): HTTP routing and middleware.
- [Socket.IO](https://socket.io/docs/v4/): live chat, presence and notifications.
- [WebSocket API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API): how persistent connections work.

### Database
- [PostgreSQL 17](https://www.postgresql.org/docs/17/) and [Prisma](https://www.prisma.io/docs/): relational modeling and database access.

### Deployment and collaboration
- [Docker Compose](https://docs.docker.com/compose/) and [Nginx](https://nginx.org/en/docs/): containers, HTTPS and reverse proxy.
- [Git](https://git-scm.com/doc): branches and merging.

## AI Usage

We used AI tools to help us build, test and document the project. **We reviewed all results and remain responsible for them.**

| Tool | What we used it for |
| --- | --- |
| **ChatGPT** | Explaining technical concepts, organizing the documentation and making explanations clearer |
| **Claude** | Finding test cases and edge cases, reviewing  code quality, and checking this README to match the code |

We also used AI to create some of the app's content:

- **Text:** writing and improving descriptions and informational content instead of a Loream.
- **Images:** creating visuals and illustrations.
