# Expense Tracker

A production-ready personal finance tool for tracking and analyzing personal expenses. Built with Next.js 16, React 19, and SQLite for local-first development.

## Features

✅ **Core Requirements**
- Create expense entries with amount, category, description, and date
- View a list of all expenses
- Filter expenses by category
- Sort expenses by date (newest first)
- Display total amount for the current list

✅ **Production Features**
- Form validation with user-friendly error messages
- Proper error handling and loading states
- Retry-friendly API with idempotency consideration
- Beautiful, responsive UI with Tailwind CSS
- Currency formatting (₹ Indian Rupee)
- Category color coding for better visualization
- Sticky form layout for easy mobile use
- Statistics dashboard with totals and averages
- Empty state messaging

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite (better-sqlite3) - local file-based
- **UI Components**: shadcn/ui with Radix UI
- **Notifications**: Sonner for toast messages
- **Form Handling**: React Hook Form + Zod validation
- **Date Handling**: date-fns

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm

### Installation

1. **Clone or download the repository**
   ```bash
   cd expense-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

The SQLite database (`expenses.db`) will be created automatically on first run in the project root directory.

## Project Structure

```
├── /app
│   ├── /api
│   │   ├── /expenses
│   │   ���   └── route.ts           # POST/GET expenses endpoints
│   │   └── /categories
│   │       └── route.ts           # GET categories endpoint
│   ├── layout.tsx                 # Root layout with error boundary
│   ├── page.tsx                   # Main page component
│   └── globals.css                # Tailwind CSS configuration
├── /components
│   ├── expense-form.tsx           # Form for creating expenses
│   ├── expense-list.tsx           # Table display of expenses
│   ├── expense-filters.tsx        # Filter and sort controls
│   └── error-boundary.tsx         # React error boundary
├── /lib
│   └── db.ts                      # Database setup and queries
└── README.md
```

## API Endpoints

### POST /api/expenses
Create a new expense entry.

**Request Body:**
```json
{
  "amount": 150.50,
  "category": "Food & Dining",
  "description": "Lunch at restaurant",
  "date": "2025-01-31",
  "idempotencyKey": "unique-key" // Optional, for deduplication
}
```

**Validation:**
- `amount`: Required, must be > 0
- `category`: Required, non-empty string
- `description`: Required, non-empty string
- `date`: Required, valid ISO date format

**Response:** 201 Created
```json
{
  "id": "expense_1706xxx_abc123",
  "amount": 150.50,
  "category": "Food & Dining",
  "description": "Lunch at restaurant",
  "date": "2025-01-31",
  "created_at": "2025-01-31T10:30:00.000Z"
}
```

### GET /api/expenses
Retrieve expenses with optional filtering and sorting.

**Query Parameters:**
- `category`: Filter by category (string)
- `sort`: Sort order - 'asc' (oldest first) or 'desc' (newest first, default)

**Example:** `/api/expenses?category=Food%20%26%20Dining&sort=desc`

**Response:** 200 OK
```json
{
  "expenses": [
    {
      "id": "expense_1706xxx_abc123",
      "amount": 150.50,
      "category": "Food & Dining",
      "description": "Lunch at restaurant",
      "date": "2025-01-31",
      "created_at": "2025-01-31T10:30:00.000Z"
    }
  ],
  "count": 1,
  "total": 150.50
}
```

### GET /api/categories
Retrieve available categories.

**Response:** 200 OK
```json
{
  "categories": [
    "Bills & Utilities",
    "Education",
    "Entertainment",
    "Food & Dining",
    "Health & Medical",
    "Other",
    "Shopping",
    "Transportation"
  ]
}
```

## Design Decisions

### 1. SQLite for Local Development
**Why:** 
- Perfect for local development without external database setup
- File-based, zero configuration needed
- Good performance for this use case
- Easy to understand and debug

**Trade-offs:** 
- Not ideal for multi-process environments (though WAL mode helps)
- For production, would recommend PostgreSQL or similar

### 2. Form Validation
**Why:**
- Client-side: Instant feedback, better UX
- Server-side: Data integrity, security
- Both layers prevent invalid data from reaching the database

### 3. Real Currency Handling
**Why:**
- Used JavaScript `number` type (IEEE 754 float)
- For a real system, would recommend storing amounts as integers (cents/paise)
- Added database constraint to prevent negative amounts

**Trade-offs:**
- Floating-point arithmetic can have precision issues
- For production financial apps, consider Decimal.js or similar

### 4. Component Architecture
**Why:**
- Separated concerns: Form, List, Filters
- Better maintainability and testability
- Reusable components

### 5. Error Boundary
**Why:**
- Catches unexpected errors and prevents full app crash
- Provides user-friendly error UI
- Helps with debugging

## Handling Edge Cases

### 1. Multiple Rapid Submissions
- **Handled by:** Disabled submit button during submission
- **UI Feedback:** Loading spinner and "Adding..." text
- **Prevention:** Form validation before submission

### 2. Network Failures & Page Refreshes
- **Handled by:** Each request is independent
- **Idempotency:** Future enhancement - can add idempotency keys for deduplication
- **Current:** Basic retry mechanism in UI error handling

### 3. Concurrent Filter & Sort Changes
- **Handled by:** useCallback dependency array ensures proper request timing
- **UI:** Loading state shown during fetch

### 4. Empty States
- **Handled by:** Specific messaging when no expenses exist or filter returns empty
- **UX:** Guidance to add first expense

### 5. Invalid Data
- **Handled by:** 
  - Client-side: Form validation with toast notifications
  - Server-side: Input validation on all endpoints
  - Database: Constraints on amount (> 0)


## Running Locally

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Database

The SQLite database is stored at the root as `expenses.db`. To reset:
```bash
rm expenses.db
npm run dev  # Database will recreate with schema
```




