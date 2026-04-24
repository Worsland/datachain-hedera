# DataChain — AI Dataset Integrity Registry on Hedera

A web application that registers AI training dataset fingerprints (SHA-256 hashes) on the Hedera Testnet blockchain, creating an immutable audit trail to ensure data integrity.

## 🎯 Project Purpose

When training AI/ML models, the integrity of training datasets is critical. This system:
- Computes a SHA-256 hash fingerprint of any dataset file
- Registers the hash + metadata on Hedera Testnet via a Topic message
- Allows anyone to verify whether a dataset has been tampered with

## 🚀 Getting Started

### 1. Prerequisites
- Node.js v18+
- A Hedera Testnet account ([portal.hedera.com](https://portal.hedera.com))

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
Copy `.env.example` to `.env` and fill in your Hedera credentials:
```bash
cp .env.example .env
```

Edit `.env`:
```
HEDERA_ACCOUNT_ID=0.0.XXXXXXX
HEDERA_PRIVATE_KEY=your_private_key_here
PORT=3000
```

### 4. Run the app
```bash
node server.js
```

Open [http://localhost:3000](http://localhost:3000)

## 🔧 Features

| Feature | Description |
|---|---|
| **Register Dataset** | Upload any dataset file → compute SHA-256 → store on Hedera HCS |
| **Verify Integrity** | Re-upload a file and compare hash to detect tampering |
| **Registry** | View all datasets registered in the current session |

## 🧱 Tech Stack

- **Backend**: Node.js + Express
- **Blockchain**: Hedera Hashgraph (Testnet) via `@hashgraph/sdk`
- **Hashing**: Node.js native `crypto` (SHA-256)
- **File Upload**: Multer (in-memory)
- **Frontend**: Vanilla HTML/CSS/JS

## 📐 Architecture

```
User uploads dataset file
        ↓
Server computes SHA-256 hash
        ↓
Metadata + hash packaged as JSON
        ↓
New Hedera Consensus Service (HCS) Topic created
        ↓
Message submitted to topic → Transaction ID returned
        ↓
Transaction ID + Topic ID stored as proof of registration
```

## 🔗 Hedera Consensus Service (HCS)

This app uses Hedera's HCS to store dataset fingerprints. Each registration:
1. Creates a new HCS Topic with memo `"AI Dataset Integrity Registry"`
2. Submits the dataset metadata + hash as a topic message
3. Returns a verifiable Transaction ID on the Hedera Testnet

You can verify any transaction at: [hashscan.io](https://hashscan.io/testnet)

## 👨‍💻 Author

Built as part of the Deep Dive into Blockchain 2026 application project by Hishaam BABIO.
