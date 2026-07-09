# StockNBill

StockNBill is a supermarket billing and inventory management system built with Node.js, Express, MySQL, Bootstrap, and vanilla JavaScript.

## Features

- Admin and Cashier authentication with role-based access.
- Product, category, and supplier management.
- Inventory dashboard with low stock, near expiry and expired product views.
- Billing module with GST calculation, bill printing, and payment recording.
- Sales history, report cards, and chart summaries.
- MySQL triggers and stored procedures for inventory automation and bill generation.

## Requirements

- Node.js 18+ (or current LTS)
- MySQL 8.0+

## Setup

1. Clone or copy the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file at the project root by copying `.env.example`:

   ```powershell
   copy .env.example .env
   ```

4. Update `.env` with your MySQL credentials.

5. Run MySQL scripts in order:

   - `database/schema.sql`
   - `database/triggers.sql`
   - `database/procedures.sql`
   - `database/seed.sql`

5. Start the app:

   ```bash
   npm start
   ```

6. Open the browser at `http://localhost:4000/pages/login.html`

## Default Users

- Admin: `admin` / `admin123`
- Cashier: `cashier` / `cashier123`

## Notes

- The system uses MySQL triggers to automatically update stock and log inventory changes.
- The `GenerateBill` stored procedure verifies stock, prevents expired product sales, and inserts bill items in a transaction.
- Expiry dates are displayed in the billing invoice and inventory pages.
