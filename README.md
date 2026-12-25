# SpendWise – Personal Expense Management System

SpendWise is a MERN-stack personal finance management application that helps users record income and expenses, monitor their spending habits, and manage monthly budgets through an interactive dashboard.

The application provides a centralized view of personal finances with transaction management, monthly spending summaries, category-wise expense analysis, and budget tracking.

## Features

### 1. User Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Protected application routes.
- Logout functionality.
- Session persistence using browser session storage.

### 2. Financial Dashboard
- Total income summary.
- Total expenses summary.
- Current balance.
- Today's expenses.
- Transaction count.
- Monthly budget overview.
- Category-wise expense breakdown.
- Monthly income and expense trends.
- Recent transactions.

### 3. Transaction Management
- Add income and expense transactions.
- Edit existing transactions.
- Delete transactions with confirmation.
- Search transactions by title.
- Filter by transaction type and category.
- Filter using date ranges.
- Sort transactions by date or amount.
- Record payment methods such as cash, UPI, card and bank transfer.

### 4. Monthly Budget Management
- Set a monthly spending budget.
- Update an existing monthly budget.
- View actual expenses against the selected month's budget.
- View remaining budget and utilization percentage.
- Monitor budget status:
  - On track
  - Warning
  - Exceeded
- View saved budgets for previous months.

**Current limitation:** Future-month navigation and advance budget creation are not supported in the current implementation. Budget tracking is available for the current month and saved historical months.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| API Communication | Axios, REST API |
| Charts | Recharts |
| Icons | Lucide React |
| Development Assistant | Frigga Code0 |

## Project Architecture

```text
SpendWise/
│
├── client/
│   └── src/
│       ├── components/
│       │   ├── common/
│       │   ├── dashboard/
│       │   ├── layout/
│       │   └── transactions/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       │   ├── auth/
│       │   ├── budget/
│       │   ├── dashboard/
│       │   └── transactions/
│       ├── services/
│       └── utils/
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── docs/
│   └── SRS.md
│
├── README.md
└── .gitignore
```

The frontend communicates with the Express backend through REST APIs. The backend authenticates requests, processes business logic and stores user-specific financial records in MongoDB.

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB local installation or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Ananyaa165/SpendWise.git
cd SpendWise
```

### 2. Backend setup

Open a terminal in the project directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the example values with your own configuration.

Start the backend:

```bash
npm run dev
```

If the project does not have a development script configured, use:

```bash
node server.js
```

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## API Endpoints

All protected endpoints require a valid JWT bearer token.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get authenticated user details |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/expenses` | Create a transaction |
| GET | `/api/expenses` | Retrieve transactions |
| GET | `/api/expenses/:id` | Retrieve a transaction |
| PUT | `/api/expenses/:id` | Update a transaction |
| DELETE | `/api/expenses/:id` | Delete a transaction |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/summary` | Financial summary |
| GET | `/api/dashboard/categories` | Category-wise expense data |
| GET | `/api/dashboard/monthly` | Monthly income and expense trends |

### Monthly Budget

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/budgets/current` | Retrieve current month's budget |
| GET | `/api/budgets/:year/:month` | Retrieve a selected month's budget |
| PUT | `/api/budgets/:year/:month` | Create or update a monthly budget |

## Testing and Verification

The application was manually tested using Postman and the browser.

| Module | Verification |
|---|---|
| Registration and login | Successful registration and authentication |
| Protected routes | Unauthorized requests rejected |
| Session management | Refresh persistence and logout verified |
| Transaction management | Create, read, update and delete verified |
| Transaction filters | Search, type and category filters tested |
| Transaction sorting | Date and amount sorting tested |
| Dashboard | Summary and analytics API responses verified |
| Monthly budget | Budget creation, update and calculations verified |
| Budget validation | Invalid amounts and date parameters tested |
| Historical budgets | Previous-month viewing verified |
| Frontend | ESLint and production build passed |

Database-backed automated test suites were not implemented as part of this project.

## Code0 AI-Assisted Development Experience

Frigga Code0 was used as a development assistant during the implementation of SpendWise.

The following activities involved AI-assisted development and independent verification:

1. **Monthly Budget API:** Assisted with implementing monthly budget creation, updating and spending calculations. Verified using Postman.
2. **Dashboard API:** Assisted with implementing financial summary, category-wise spending and monthly analytics endpoints. Verified API responses.
3. **Frontend Foundation and Authentication:** Assisted with React application structure, routing, authentication context, registration and login. Tested authentication flows manually.
4. **Dashboard Implementation:** Assisted with dashboard components, API integration, charts and financial summary cards. Verified against backend responses.
5. **Transaction and Budget Pages:** Assisted with transaction CRUD, filters, sorting, budget tracking, historical month viewing and validation. Verified using the browser and API testing.

AI assistance was reviewed and tested rather than accepted without verification.

## Software Requirements Specification

The project's requirements, scope, functional requirements and non-functional requirements are documented in:

`docs/SRS.md`

## Demo Account

A separate demo account can be provided for evaluators to explore the application.

- **Email:** `spendwise.test@example.com`
- **Password:** `Test@12345`

The demo account should contain sample transactions and a monthly budget so the dashboard and budget features can be explored immediately.

*Note: These credentials are for a dedicated public demonstration account only. Do not use personal account credentials.*

## Screenshots and Preview

Application screenshots will be available in the `docs/screenshots/` directory.

Planned screenshots:

- Login page
- Registration page
- Financial dashboard
- Transactions page
- Add and edit transaction forms
- Monthly budget page
- Budget progress and status

**Live Demo:** `[ADD_DEPLOYED_APPLICATION_URL_IF_AVAILABLE]`

## Future Improvements

- Support for advance budget creation for future months.
- Improved automated integration and end-to-end testing.
- Application deployment with a publicly accessible demo.
- Enhanced reporting and financial insights.

## Author

**Ananya**

MCA – CHRIST (Deemed to be University)

GitHub: [Ananyaa165](https://github.com/Ananyaa165)

## License

This project was developed as an academic practical assessment.
