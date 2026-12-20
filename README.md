# SpendWise – Personal Finance Manager

## Introduction
SpendWise is a personal finance management application built to help users manage their income, expenses, budgets, and savings in one place.

## Features
- Secure User Authentication
- Income and Expense Tracking
- Monthly Budget Management
- Savings Goals
- Financial Reports and Charts
- Light and Dark Mode

## Tech Stack
- **Frontend:** React.js, CSS
- **Backend:** Java 17, Spring Boot, Spring Security
- **Database:** MySQL
- **Tools:** Maven, Git, GitHub

## How to Run the Project

**1. Clone the repository**
```bash
git clone https://github.com/meghaalokhandde/SpendWise.git
cd SpendWise
```

**2. Configure MySQL**

Create a database named `spendwise_db` in MySQL.

**3. Start the Backend**

Configure `DB_PASSWORD` and `JWT_SECRET` environment variables, then run:

```bash
./mvnw spring-boot:run
```

Backend runs at: `http://localhost:8081`

**4. Start the Frontend**

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`