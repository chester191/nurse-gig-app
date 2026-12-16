# Nurse Gig App — Simplified Educational Replica

A Node.js + Angular + PostgreSQL replica of a Clipboard Health-style nursing gig marketplace.

**Purpose**: Demonstrate the core mechanics observed in the "We Had 100 Workers Test A Gig App" video:
- Facilities post shifts at a fixed bill rate.
- Workers see **personalized hourly rates** for the same shift (algorithmic variation ~±2%).
- Workers can book shifts at the offered rate.
- Useful for studying win probability concepts: probability of securing a shift, expected earnings under different strategies, bidding dynamics, etc.

## Project Structure

```
nurse-gig-app/
├── db/
│   └── schema.sql          # Postgres schema + sample data
├── backend/
│   ├── server.js           # Express API with auth + personalized pricing
│   ├── package.json
│   └── .env.example
└── frontend/
    └── README.md           # Angular setup notes + component guidance
```

## Quick Start

### 1. Database
```bash
createdb nursegig
psql -d nursegig -f db/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env   # edit DATABASE_URL and JWT_SECRET
npm start
```

### 3. Frontend
Follow instructions in `frontend/README.md` to scaffold Angular and connect to the API.

## Key Feature: Personalized Pricing

In `backend/server.js`, the `calculatePersonalizedRate` function generates a unique offer for each user-shift pair using a deterministic seed. Different nurses see slightly different rates for the identical shift — matching the audit findings.

This creates an excellent domain for modeling:
- Expected value of accepting vs. waiting
- Probability of "winning" a shift given bid or acceptance threshold
- Strategy under uncertainty

**Note**: This is a simplified educational simulation, not a production system or exact copy of any proprietary algorithm.
