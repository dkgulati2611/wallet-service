# Internal Wallet Service

A high-traffic, closed-loop wallet service for managing virtual application-specific credits (e.g., "Gold Coins") with a double-entry ledger system.

## Tech Stack
- **Node.js & TypeScript**: For type safety and high performance.
- **Express.js**: Lightweight and flexible REST API framework.
- **PostgreSQL**: Relational database with full ACID support, essential for financial/ledger integrity.
- **TypeORM**: Robust ORM with excellent transaction and locking support.
- **Docker**: For easy deployment and environment consistency.

## Core Features
- **Double-Entry Ledger**: Every transaction records balanced debits and credits across wallets (Treasury, Revenue, Marketing, and User wallets).
- **Concurrency Control**: Uses pessimistic locking (`SELECT FOR UPDATE`) with sorted wallet IDs to avoid deadlocks.
- **Idempotency**: All transaction endpoints require a `referenceId` (idempotency key) to prevent duplicate processing.
- **Data Integrity**: Balance checks and updates are performed within ACID transactions.

## How to Run

### 1. Prerequisites
- Docker and Docker Compose installed.

### 2. Setup and Start
```bash
# Clone the repository and navigate to the directory
cd internal_wallet_service

# Spin up the database and application
docker-compose up -d --build
```

### 3. Seed the Database
Wait for the application and database to be healthy, then run the seed script:
```bash
docker-compose exec app npm run seed
```
This script initializes:
- Assets: GOLD, DIAMOND, POINTS.
- System Wallets: TREASURY, MARKETING, REVENUE for each asset.
- Users: Alice and Bob with initial Gold balances funded by the Treasury.

### 4. API Documentation
- **Swagger UI**: Access the interactive API documentation at `http://localhost:4000/api-docs` after starting the server.

### 5. API Endpoints
- **Get Balance**: `GET /v1/wallets/:userId/balance`
- **Top-up**: `POST /v1/wallets/top-up`
- **Bonus**: `POST /v1/wallets/bonus`
- **Spend**: `POST /v1/wallets/spend`

Example Top-up request:
```json
{
  "userWalletId": "ALICE_WALLET_ID",
  "amount": 100,
  "referenceId": "unique_tx_123",
  "assetCode": "GOLD"
}
```

## Strategy for Concurrency
1. **Pessimistic Locking**: We lock the `Wallet` rows involved in a transaction using `FOR UPDATE`. This ensures only one process can modify a wallet's balance at a time.
2. **Deadlock Avoidance**: When locking multiple wallets (e.g., From and To), we always sort the wallet IDs and lock them in a consistent order. This breaks the circular wait condition required for deadlocks.
3. **Idempotency Safeguard**: Before processing any transaction, we check if the `referenceId` already exists in the `transactions` table.
