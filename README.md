# Loan Advisor — Minimal MVP

## Overview
A demo loan advisor app with a React frontend, Express backend, EMI calculator, mock product catalog, and AI-grounded recommendations.

## Setup
1. Copy `.env.example` to `server/.env` and set `LLM_TOKEN`.
2. Install dependencies:

```bash
npm run install:all
```

> Make sure your backend `.env` contains:
> - `LLM_TOKEN` for the wrapper API
> - `PORT=4000` if you want the backend to run on the default port

## Run
Start backend:

```bash
npm run start:server
```

Start frontend:

```bash
npm run start:client
```

Visit `http://localhost:5173` and use the form.

## Screenshots

- `ScreenShots/Screenshot 2026-07-06 204849.png` — form and input flow
- `ScreenShots/Screenshot 2026-07-06 204946.png` — recommendation results and AI explanation
- `ScreenShots/Screenshot 2026-07-06 205022.png` — image attachment flow and error handling

If you upload images, the backend will try to include them in the AI prompt. If the wrapper rejects the image, the app retries without it so the loan recommendation still returns.

## Features
- Accepts loan amount, income, existing EMI, purpose, tenure, employment type, risk profile, and optional file/metadata inputs.
- Recommends products from a mock catalog: Personal Loan, Salary Advance, BNPL, Secured Loan, Top-up Loan.
- Calculates EMI, total interest, total repayment, and affordability ratio.
- Uses AI to generate grounded explanations in plain language.
- Includes disclaimers that final approval depends on underwriting and verification.
- Mock user-level access control using token-based headers.

## Security & Privacy Notes
- Authentication is mocked with `Authorization: Bearer <userId>`.
- User requests are scoped to the authenticated user by token.
- Sensitive financial inputs are sent only over local transport in this demo.
- In a real implementation, user data would be isolated per account and stored securely, with TLS for transport, encrypted storage, and least-privilege access.

## Prompt Strategy
The backend sends the product data and calculation results to the LLM with an instruction to respond in compact JSON. The prompt includes:
- customer profile
- recommended product
- interest rate
- EMI and repayment totals
- tenure guidance
- approval disclaimer

This reduces hallucination and keeps the response grounded in app-generated numbers.

## Assumptions
- No production authentication or database is required for the prototype.
- AI calls are mediated by the external wrapper; the app uses a token read from `server/.env`.
- File/image metadata support is optional and only included for demo purposes.
- User tokens are mocked as `demo-user` and `biz-user`.

## Test Cases
1. Valid salary advance request:
   - income: 40000
   - loan amount: 50000
   - tenure: 24
   - should return Salary Advance with EMI and costs.
2. Top-up loan with existing EMI:
   - existing EMI > 0
   - loan amount under top-up max
   - should recommend Top-up Loan.
3. Low income, high loan amount:
   - should still return the best available product and include caution on affordability.
4. Unsupported file sizes:
   - large base64 attachments should return `Payload too large` with a 413 status.
5. Mock auth:
   - request with `Authorization: Bearer demo-user` succeeds;
   - request without auth returns 401.

## Architecture
- `client/`: React + Vite frontend
- `server/`: Express API backend
  - `routes/recommend.js`: recommendation route
  - `services/llm.js`: AI wrapper integration
  - `utils/emi.js`: EMI calculator
  - `utils/recommendation.js`: product selection logic
  - `middleware/auth.js`: mock token auth
  - `data/products.js`: loan products
  - `data/users.js`: mock user store
