# CallSheet – Film Production Management

A lightweight, responsive call sheet application built using the MERN stack. It helps film production teams create, manage, view, and share daily shooting schedules in one place.

## Features

- Create Call Sheets:** Add shoot dates, production locations, and general call times.
- Edit Call Sheets: Record cast names, character names, and individual call times.
- Public Sharing:** Share call sheets through a public link without requiring sign-in.
- Secure Editing: Private edit tokens protect update and delete operations.
- Responsive Design: Designed for desktop and mobile viewing.

## Technology Stack

 - MongoDB, Express.js, React.js, Node.js

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Git

### Install backend dependencies

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

### Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5001/api
```

