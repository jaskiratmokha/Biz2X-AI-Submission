# Biz2X Load Advisor Pvt — Minimal MVP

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

### Form and Input Flow
![Form and input flow](ScreenShots/Screenshot%202026-07-06%20204849.png)

### Recommendation Results and AI Explanation
![Recommendation results and AI explanation](ScreenShots/Screenshot%202026-07-06%20204946.png)

### Image Attachment Flow and Error Handling
![Image attachment flow and error handling](ScreenShots/Screenshot%202026-07-06%20205022.png)

If you upload images, the backend will try to include them in the AI prompt. If the wrapper rejects the image, the app retries without it so the loan recommendation still returns.

## Features
- Accepts loan amount, income, existing EMI, purpose, tenure, employment type, and risk profile.
- Recommends products from a mock catalog: Personal Loan, Salary Advance, BNPL, Secured Loan, Top-up Loan.
- Calculates EMI, total interest, total repayment, and affordability ratio.
- Uses AI to generate grounded explanations in plain language.
- **Ask Follow-up Questions**: After receiving a recommendation, users can ask conversational questions about the loan in a chat-like interface.
- **Download Recommendations**: Users can download loan recommendations as text files for record-keeping.
- **Translate Page**: Built-in page translation support via Google Translate for multiple languages.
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
- Product catalog is static and limited to 5 loan types.
- EMI calculations use standard simple-interest formulas without compounding variations.
- Deployment is local-only (localhost); no cloud or multi-server setup assumed.
- Users have modern browsers that support ES6+ and the Google Translate API.

## Limitations
- **No Persistent Storage**: User data and request history are not saved; all data is in-memory or ephemeral.
- **Mocked Authentication**: Token-based auth is hardcoded; no real user identity verification or session management.
- **Limited Product Catalog**: Only 5 predefined loan products are available; no dynamic product management.
- **No Rate Limiting or Throttling**: The app does not prevent abuse or high-volume requests.
- **Simplified EMI Calculation**: EMI formula is basic and does not account for variable rates, processing fees, or penalty clauses.
- **File Size Restrictions**: Large image attachments (>5MB base64) will trigger a 413 error and retry without the file.
- **Single LLM Call Per Recommendation**: Initial recommendations rely on a single AI call; no multi-turn dialogue for refinement (follow-up questions are separate calls).
- **Local Network Only**: Frontend and backend must run on the same machine or local network; no multi-region or cross-network support.
- **No Logging or Monitoring**: No audit trail, error tracking, or performance metrics.
- **Browser-Dependent Translation**: Page translation relies on Google Translate; may not work offline or in restricted networks.
- **No Caching**: Every recommendation request queries the LLM; no caching of similar requests.
- **Mobile UX Not Optimized**: Responsive design is basic; UI may not be ideal on very small screens.

## Trade-offs
- **Speed vs. Security**: Mocked authentication and hardcoded product rules were chosen for rapid prototyping over production-grade security and flexibility.
- **Simplicity vs. Accuracy**: EMI calculation uses a straightforward formula rather than accounting for real-world variations (variable rates, fees, penalties).
- **Client-Side Validation vs. Server Authority**: Form inputs are validated on the frontend for UX but still require server-side checks; client-side validation can be bypassed.
- **Single Request vs. Multi-Turn Dialogue**: One LLM call per recommendation is faster but less nuanced than multi-turn conversation for refinement.
- **Hardcoded Rules vs. Machine Learning**: Product selection uses rule-based logic (income thresholds, EMI ratios) rather than ML models; more interpretable but less adaptive.
- **No Database vs. File-Based Data**: Avoiding a database simplifies setup but makes multi-user deployment and data persistence harder.
- **Feature Completeness vs. Code Size**: Many real-world features (full approval workflow, document upload, credit scoring) are omitted to keep the demo minimal.
- **Demo Data vs. Real Financial Products**: Mock product catalog with fixed terms; real loans have many variables and market-driven pricing.
- **Local Deployment vs. Scalability**: Running locally avoids infrastructure complexity but limits concurrent users and geographic reach.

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
  - `routes/recommend.js`: loan recommendation route
  - `routes/followup.js`: conversational follow-up questions route
  - `services/llm.js`: AI wrapper integration
  - `utils/emi.js`: EMI calculator
  - `utils/recommendation.js`: product selection logic
  - `middleware/auth.js`: mock token auth
  - `data/products.js`: loan products
  - `data/users.js`: mock user store
