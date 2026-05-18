# SunuMed — Decentralized Electronic Health Records

A blockchain-based Electronic Health Record (EHR) platform built on Ethereum (Sepolia testnet). Patients own their medical data and control who can access it, solving the problem of fragmented health records across hospitals.

## Problem Statement

In Senegal and across Africa, patients lose their medical records when switching hospitals. There is no single source of truth — each hospital maintains its own siloed database. Patients are forced to repeat expensive tests and procedures because previous results are inaccessible.

## Solution

SunuMed uses blockchain technology to create an immutable, patient-controlled medical record system:

- **Patients** own their data and cryptographically control who can read/write to their chart
- **Doctors** document consultations on-chain with attached medical documents stored on IPFS
- **Administrators** verify and credential doctors on the blockchain network
- **Records** are permanent, tamper-proof, and follow the patient across any hospital

## Architecture

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Smart Contract | Solidity (^0.8.0) | Role-based access control, medical record storage, permission management |
| Blockchain | Ethereum (Sepolia Testnet) | Immutable data layer, transaction verification |
| File Storage | IPFS (via Pinata) | Decentralized storage for large medical documents (X-rays, PDFs) |
| Frontend | React 19 + Vite + TypeScript | Professional clinical workspace UI |
| Wallet | MetaMask | User authentication and transaction signing |

## Smart Contract Features

- **Role-Based Access Control**: Admin → Doctor → Patient hierarchy enforced via `require()` statements
- **Patient Data Sovereignty**: Only patients can call `grantAccess()` to authorize doctors
- **On-chain/Off-chain Hybrid**: Medical documents stored on IPFS, only the CID hash stored on Ethereum (gas optimization)
- **Emergency Access Protocol**: `emergencyView()` bypasses permissions but emits an `EmergencyAccessTriggered` event — a permanent, public audit trail
- **Iterable Authorization Tracking**: `getAuthorizedDoctors()` returns the full list of doctors a patient has authorized

## Getting Started

### Prerequisites

- Node.js 18+
- MetaMask browser extension
- Sepolia testnet ETH (from a faucet)

### Installation

```bash
# Install root dependencies (Hardhat, Solidity)
npm install

# Install frontend dependencies
cd frontend
npm install
```

### Environment Setup

Create `frontend/.env.local`:
```
VITE_PINATA_JWT=your_pinata_jwt_token
```

Create `.env` in root:
```
SEPOLIA_PRIVATE_KEY=your_deployer_private_key
```

### Deploy Smart Contract

```bash
npx hardhat compile
npx hardhat ignition deploy ./ignition/modules/SenegalEHR.ts --network sepolia
```

### Run Frontend

```bash
cd frontend
npm run dev
```

### Run Tests

```bash
npx hardhat test
```

## Demo Workflow

1. **Admin** connects with the deployer wallet → verifies a doctor's wallet address
2. **Patient** connects with any wallet → authorizes the verified doctor
3. **Doctor** connects → looks up the patient → documents a consultation with an uploaded medical file
4. **Patient** reviews their records, views attached documents, and verifies the transaction on Etherscan

## Contract Address (Sepolia)

```
0x0744B037b431b8A84C098C811F0d2F908e5FD395
```

[View on Etherscan](https://sepolia.etherscan.io/address/0x0744B037b431b8A84C098C811F0d2F908e5FD395)

## Tech Stack

- **Solidity** — Smart contract language
- **Hardhat 3** — Development framework & testing
- **Ethers.js** — Blockchain interaction library
- **React 19 + Vite** — Frontend framework
- **TypeScript** — Type-safe development
- **IPFS / Pinata** — Decentralized file storage
- **MetaMask** — Web3 wallet authentication
