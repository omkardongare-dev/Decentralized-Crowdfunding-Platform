# Decentralized Crowdfunding Platform

A fourth-year CSE mini-project starter using **Java 21, Spring Boot, Spring Data JPA, H2, React, Solidity, Hardhat, and MetaMask**.

## Features
- Campaign creation and listing
- Campaign details and progress
- Donation tracking
- REST API backed by Spring Boot and H2
- Optional Solidity smart contract for blockchain-based campaign funding
- React frontend
- Sample/demo mode for backend-only testing

> Important: This is an educational starter project, not a production crowdfunding or financial application. The included backend demo records simulated donations in a database; it does **not** verify blockchain transactions. For real blockchain mode, deploy the Solidity contract and connect the frontend wallet. Before production use, add signature verification, transaction receipt validation, access controls, validation, tests, security review, and legal/compliance review.

## Prerequisites
- JDK 21+
- Maven 3.9+
- Node.js 20+
- npm
- Optional for blockchain mode: Node.js, Hardhat, MetaMask

## 1. Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend: `http://localhost:8080`
H2 console: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:crowdfunding`
- Username: `sa`
- Password: (blank)

## 2. Run the frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## 3. API endpoints
- `GET /api/campaigns` — list campaigns
- `GET /api/campaigns/{id}` — campaign detail
- `POST /api/campaigns` — create campaign
- `POST /api/campaigns/{id}/donations` — record a demo donation
- `GET /api/campaigns/{id}/donations` — campaign donation history
- `GET /api/health` — health check

### Example create campaign
```json
{
  "title": "Community Library",
  "description": "Raise funds for books and study materials.",
  "creatorAddress": "0x1234567890123456789012345678901234567890",
  "targetAmount": 5.0,
  "deadline": "2027-03-01T18:00:00"
}
```

### Example demo donation
`POST /api/campaigns/1/donations`
```json
{
  "donorAddress": "0x1234567890123456789012345678901234567890",
  "amount": 0.25,
  "transactionHash": "demo-tx-001"
}
```
Amounts in the demo API are represented as ETH-like decimal values, not wei. The demo endpoint does not move funds.

## 4. Optional Solidity contract
The contract lives in `blockchain/contracts/Crowdfunding.sol`. See `blockchain/README.md` for local deployment instructions.

## Project structure
```text
DecentralizedCrowdfundingPlatform/
├── backend/       Spring Boot REST API
├── frontend/      React + Vite frontend
└── blockchain/    Solidity contract + Hardhat setup
```
