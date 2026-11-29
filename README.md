# Messenger

## Project Overview

*Messenger* is a web messaging application that allows registered users to chat through private conversations and group chats.

The application supports user registration and authentication, persistent message history, and real-time message delivery. Users can access conversations in which they are permitted to be in.

### Project Features

- User Account Registration
- User Account Login
- Password Hashing using bcrypt
- User Account Authentication using JSON Web Tokens (JWT)
- Private Conversation Creation (One-on-One between Users)
- Private Conversation Message Sending Capabilities
- Group Conversation Creation (between Multiple Users)
- Group Conversation Message Sending Capabilities
- Persistent Message Data Storage (message content, sender, conversation, and timestamp) using MongoDB
- Real-Time Message Delivery using Socket.IO
- Accurate Conversation History Retrieval
- Server-Side User Authentication and Conversation Membership Validation

---

## Technology Stack Information

For this project, a MERN (MongoDB, Express, React, Node.js) Stack was used to implement technical features.

The entire list of programs that were used for this *Messenger* Application Project includes (in alphabetical order):

- Frontend: React 19, Vite
- Backend: Node.js 24, Express 5
- Database: MongoDB 7.0, Mongoose
- Authentication: JWT, bcrypt
- Real-Time Message Delivery: Socket.IO
- Containerization: Docker Compose
- Automated Testing: Node.js Test Runner
- Linting: Oxlint

---

## Project Prerequisites

In order for a developer to run the Frontend and Backend code for this *Messenger* Application correctly and efficiently, one must have these programs and tools downloaded and active:

- Docker
- Docker Compose
- Node.js 24
- npm

NVS must be installed. Follow these steps:

```bash
$ export NVS_HOME="$HOME/.nvs"
$ git clone https://github.com/jasongin/nvs "$NVS_HOME"
$ . "$NVS_HOME/nvs.sh" install
$ nvs add lts
$ nvs use lts
$ node –-version
```

How to verify the Node.js and npm installations:

```bash
$ node --version
$ npm --version
```

---

## Installation Process

Clone the repository and go to the project directory.

Install dependencies for the root project, backend, frontend:

```bash
$ npm install
$ npm install --prefix server
$ npm install --prefix client
```

---

## Environment Configuration

The *Messenger* development environment can be configured by setting up .env using ".env.example"

Create a local environment configuration file using this example:

```bash
$ cp .env.example .env
```

Open .env and configure the follwing variables

- PORT: Port used by the backend server.
- MONGODB_URI: MongoDB connection string.
- JWT_SECRET: Secret used to sign and validate authentication tokens.

Example:

```bash
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/messenger
JWT_SECRET=add.secret.here
```

_Important:_ Replace "add.secret.here" with randomly generated, strong secret before running the application. Never commit .env or other files containing legitimate secrets to the GitHub repository.

---

## Starting up MongoDB

*Messenger* uses Docker Compose to run MongoDB.

From the project root, execute:

```bash
$ docker compose up -d
```

Verify that the MongoDB container is running:

```bash
$ docker compose ps
```

To stop the MongoDB container:

```bash
$ docker compose down
```

The database uses a persistent Docker volume, so stopping the container does not remove stored messages or user data.

---

## Application Startup

To start the application in the development environment, start MongoDB and launch the frontend and backend code.

From the project root, execute:

```bash
  $ npm run dev
```

This command starts both the backend and frontend development servers.

The application is available at:

- Frontend: http://localhost:5173

- Backend API: http://localhost:3000

To check the backend health endpoint, visit:

http://localhost:3000/api/health

---

## Application Testing and Verification:

Automated tests, frontend linting, and the production build were all executed to ensure the program ran successfully.

### To run Automated Tests, in the project root, execute:

```bash
$ npm test
```

The automated backend tests currently verify authentication middleware behavior, including:

- Requests without an authorization header.
- Requests containing invalid JWT tokens.
- Requests containing valid JWT tokens.

### To run the Frontend Linter, in the project root, execute:

```bash
$ npm run lint
```

### Lastly, to run Production Build, in the project root, execute:

```bash
  $ npm run build
```

The generated frontend files are placed in the client/dist directory.

---

## Project Structure:

```bash
messenger-app/
├── client/
│   └── src/
│       └── App.jsx
├── server/
│   ├── models/
│   ├── tests/
│   └── index.js
├── docs/
│   ├── diagrams/
│   ├── analysis.md
│   ├── ethics-reflection.md
│   ├── implementation-report.md
│   ├── requirements.md
│   ├── statement-of-work.md
│   └── verification.md
├── compose.yaml
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Known Project Limitations:

The current implementation provides the core private and group messaging functionality. The following features remain potential improvements:

- Adding and removing users from existing group conversations.
- User blocking and message reporting.
- Editing and deleting previously sent messages.
- Public group finding and accessing.
- Additional automated tests covering API Routes, Database Operations, and Socket.IO Authorization.

---

## Documentation

Additional project documentation is available in the docs/ directory, including the Statement of Work, requirements, diagrams, ethics reflection, implementation report, and verification instructions.

---
