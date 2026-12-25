# SpendWise – Personal Expense Management System

SpendWise is a MERN-stack personal finance application that helps users record income and expenses, understand their spending patterns, and manage a monthly spending budget.

**Repository:** https://github.com/Ananyaa165/SpendWise

## Features

### Authentication
- User registration and login.
- Protected application routes.
- Session restoration and logout.

### Dashboard
- Income, expenses, balance and today's expense summary.
- Transaction count and recent transactions.
- Category-wise expense breakdown.
- Monthly income and expense trends.
- Monthly budget information.

### Transaction management
- Create, view, edit and delete transactions.
- Record both income and expenses.
- Categorise transactions and select a payment method.
- Search transactions by title.
- Filter by type, category and date range.
- Sort by date or amount.

### Monthly budget
- Create or update an overall monthly budget.
- View actual expenses, remaining budget and utilisation.
- See the budget status (on track, warning or exceeded).
- Navigate to previous months and view historical budgets.
- Validate budget amounts before saving.

**Scope note:** The current application supports setting or updating a budget for a month from that month's budget view. It does not provide advance creation of budgets for future months; future-month navigation is intentionally disabled.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing and requests | React Router DOM, Axios |
| Charts and icons | Recharts, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Development and verification | Frigga Code0, GitHub Copilot CLI, Postman, ESLint |

## Application architecture

SpendWise follows a client–server architecture:

```text
Browser
  |
  v
React + Vite frontend
  |-- Authentication context and protected routes
  |-- Dashboard, Transactions and Monthly Budget pages
  |-- Axios API service
  |
  | HTTP requests with JWT bearer token
  v
Node.js + Express REST API
  |-- Authentication routes/controllers/middleware
  |-- Expense transaction routes/controllers
  |-- Dashboard aggregation endpoints
  |-- Monthly budget routes/controllers
  |
  v
MongoDB
  |-- Users
  |-- Transactions
  |-- Monthly budgets
```

The frontend communicates with the Express API. Protected API endpoints validate the JWT and scope user-owned records to the authenticated user. MongoDB stores user, transaction and budget data.

## Project structure

```text
SpendWise/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── server/                 # Express backend
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── docs/
│   ├── SRS.md
│   └── screenshots/
└── README.md
```

## Prerequisites

- Node.js and npm.
- MongoDB running locally, or a MongoDB Atlas connection string.
- Git.

## Setup and installation

### 1. Clone the repository

```bash
git clone https://github.com/Ananyaa165/SpendWise.git
cd SpendWise
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory. Use the variable names expected by the backend configuration. A typical local configuration is:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Do not commit `.env` files or share real database credentials or JWT secrets.

Start the backend from the `server/` directory:

```bash
node server.js
```

If the server package defines a development script, you can use its configured command instead.

### 3. Configure the frontend

Open a second terminal from the repository root:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

Register a new account to use the application. Each user sees and manages their own transactions and budgets.

## Running the application

Run the backend and frontend in separate terminals:

| Terminal | Directory | Command |
|---|---|---|
| Backend | `server/` | `node server.js` |
| Frontend | `client/` | `npm run dev` |

Ensure MongoDB is reachable and the backend environment variables are configured before using the frontend.

## Demo Account

A separate demo account is available for evaluators to explore SpendWise without having to register.

| Detail | Value |
|---|---|
| Email | `spendwise.test@example.com` |
| Password | `Test@12345` |

The demo account should contain sample transactions and a monthly budget so evaluators can immediately explore:

- Dashboard financial summaries and analytics.
- Transaction history and category-wise spending.
- Monthly budget and spending progress.
- Transaction search, filtering and sorting.

**Note:** These credentials are intended exclusively for the public demonstration account. Do not use personal account credentials. Changes made while using the demo account may be visible to other evaluators.

## Screenshots and demonstration

### Dashboard

![SpendWise dashboard](docs/screenshots/dashboard.png)

### Transactions

![SpendWise transactions](docs/screenshots/transactions.png)

### Monthly budget

![SpendWise monthly budget](docs/screenshots/monthly-budget.png)

### API verification evidence

![Budget API evidence](docs/screenshots/api-budget-response.png)

![Transaction API evidence](docs/screenshots/api-transaction-response.png)

**Live demo:** Not deployed yet. Run the application locally using the instructions above.

## AI-assisted development experience – Frigga Code0

Frigga Code0 was used as an AI-assisted development tool with GitHub Copilot CLI as the AI provider. Code0 helped inspect the existing project structure, plan implementation tasks, generate and refine code, and troubleshoot issues.

The developer reviewed the generated changes and independently tested the application. Code0 supported development; it did not replace manual verification.

### Specific Code0 activities

1. **Monthly Budget API:** Assisted with the budget model/controller, budget creation and update logic, expense aggregation, remaining balance, utilisation and budget status.
2. **Dashboard APIs:** Assisted with authenticated financial summary, category-wise expense aggregation and monthly trend endpoints.
3. **Frontend foundation and authentication:** Assisted with React application structure, routing, authentication context, registration, login, protected routes, session restoration and logout.
4. **Dashboard frontend:** Assisted with reusable dashboard cards, charts, recent transactions, Axios integration and loading/error/empty states.
5. **Transactions and Monthly Budget frontend:** Assisted with transaction CRUD, search, filters, sorting, budget progress display, historical budget retrieval, validation and INR-to-paise conversion.

### Independent verification

- Authentication flows were tested in the browser, including registration, login, invalid password, protected-route redirection, refresh/session restoration and logout.
- Backend endpoints and calculations were checked using Postman.
- Transaction creation, editing, deletion, search, filtering and sorting were tested in the browser.
- Monthly budget creation/update, progress calculations, historical viewing and invalid amount validation were tested.
- Frontend ESLint and production build checks were run successfully. The Vite build reported a large JavaScript chunk warning; the build itself completed.

## Data and security notes

- Register a personal account to explore the application. Do not rely on shared test credentials.
- Never publish `.env` files, MongoDB connection strings, JWT secrets, access tokens or private credentials.
- Transaction and budget records are associated with the authenticated user.
- The application is a learning/practical assessment project and is not connected to real bank accounts.

## Project documentation

- `docs/SRS.md` — Software Requirements Specification (include the SRS already maintained in the repository).
- [Code0 AI-Assisted Development Log](docs/Code0-AI-Development-Log.docx)

## Author

**Ananya**  
MCA – CHRIST (Deemed to be University)  
GitHub: [Ananyaa165](https://github.com/Ananyaa165)
