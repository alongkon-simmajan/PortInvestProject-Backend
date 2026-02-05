# PortInvest Backend

Stock Portfolio Management Backend built with ElysiaJS, Node.js, and Prisma.

## Prerequisites

- Node.js 18+ installed
- npm (comes with Node.js)
- Docker Desktop (for PostgreSQL)

## Setup

1. **Start PostgreSQL database:**
   ```bash
   docker-compose up -d
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://portinvest_user:portinvest_password@localhost:5432/portinvest_db?schema=public"
   ```
   
   **Note**: Yahoo Finance API is used for market data and doesn't require an API key!

4. **Generate Prisma Client:**
   ```bash
   npm run prisma:generate
   ```

5. **Run database migrations:**
   ```bash
   npm run prisma:migrate
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

The server will run on `http://localhost:3000`

## API Endpoints

### Portfolios
- `GET /api/portfolios` - List all portfolios
- `POST /api/portfolios` - Create portfolio
- `GET /api/portfolios/:id` - Get portfolio with holdings
- `PUT /api/portfolios/:id` - Update portfolio
- `DELETE /api/portfolios/:id` - Delete portfolio
- `GET /api/portfolios/:id/analytics` - Get portfolio analytics

### Holdings
- `GET /api/holdings?portfolioId=:id` - Get holdings for portfolio
- `POST /api/holdings` - Add stock to portfolio

### Transactions
- `GET /api/transactions?portfolioId=:id` - Get transaction history
- `POST /api/transactions` - Record buy/sell transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Watchlist
- `GET /api/watchlist` - Get all watchlist items
- `POST /api/watchlist` - Add symbol to watchlist
- `DELETE /api/watchlist/:symbol` - Remove from watchlist

### Market Data
- `GET /api/market/quote/:symbol` - Get current price
- `POST /api/market/quotes` - Get multiple prices
- `GET /api/market/historical/:symbol` - Get historical data
- `GET /api/market/index/:symbol` - Get index data
- `GET /api/market/stream` - SSE endpoint for real-time prices

## Database Management

- **Prisma Studio** (GUI for database):
  ```bash
  npm run prisma:studio
  ```

- **Reset database:**
  ```bash
  npm run prisma:migrate reset
  ```

## Notes

- **Market Data**: Uses Yahoo Finance API (via `yahoo-finance2` package) - **No API key required!**
- The average cost calculation is automatically handled when adding transactions
- Fractional shares are supported (e.g., 0.5 shares)
- If API calls fail, the app will gracefully handle errors and continue functioning without market data
- Yahoo Finance has rate limits, so requests are throttled to avoid issues