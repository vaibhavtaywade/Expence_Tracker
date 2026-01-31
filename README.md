# Expense Tracker

A production-ready personal finance tool for tracking and analyzing personal expenses. Now built with **Streamlit** and **Python** for easy deployment and local-first development using SQLite.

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
- Beautiful, responsive UI with Streamlit widgets
- Currency formatting (₹ Indian Rupee)
- Category color coding for better visualization
- Sticky form layout for easy mobile use
- Statistics dashboard with totals and averages
- Empty state messaging

## Tech Stack

- **Frontend & App Framework**: Streamlit (Python)
- **Backend/Database**: SQLite (via Python's `sqlite3`)
- **UI Components**: Streamlit widgets
- **Form Handling**: Streamlit forms + Python validation
- **Date Handling**: Python `datetime`

## Setup Instructions

### Prerequisites
- Python 3.8+
- pip

### Installation

1. **Clone or download the repository**
   ```bash
   cd expense-tracker
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Streamlit app**
   ```bash
   streamlit run app.py
   ```

4. **Open your browser**
   Streamlit will open automatically, or navigate to `http://localhost:8501`

The SQLite database (`expenses.db`) will be created automatically on first run in the project root directory.

## Project Structure

```
├── app.py                      # Main Streamlit app
├── db.py                       # Database setup and queries
├── utils.py                    # Utility functions (formatting, etc.)
├── requirements.txt            # Python dependencies
├── expenses.db                 # SQLite database (auto-created)
└── README.md
```

## Database

The SQLite database is stored at the root as `expenses.db`. To reset:
```bash
rm expenses.db
streamlit run app.py  # Database will recreate with schema
```

## Design Decisions

### 1. Streamlit for UI & App Logic
**Why:** 
- Rapid prototyping and deployment
- All-in-one Python stack
- Easy to use and share

### 2. SQLite for Local Development
**Why:** 
- Perfect for local development without external database setup
- File-based, zero configuration needed
- Good performance for this use case
- Easy to understand and debug

**Trade-offs:** 
- Not ideal for multi-process environments
- For production, would recommend PostgreSQL or similar

### 3. Form Validation
**Why:**
- Streamlit forms provide instant feedback
- Python validation ensures data integrity

### 4. Real Currency Handling
**Why:**
- Used Python `float` type
- For a real system, would recommend storing amounts as integers (cents/paise)
- Added database constraint to prevent negative amounts

**Trade-offs:**
- Floating-point arithmetic can have precision issues
- For production financial apps, consider `decimal.Decimal`

### 5. Component Architecture
**Why:**
- Separated concerns: Form, List, Filters
- Better maintainability and testability
- Reusable functions

### 6. Error Handling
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
- **Current:** Basic retry mechanism in UI error handling

### 3. Concurrent Filter & Sort Changes
- **Handled by:** Streamlit reruns script on input change
- **UI:** Loading state shown during fetch

### 4. Empty States
- **Handled by:** Specific messaging when no expenses exist or filter returns empty
- **UX:** Guidance to add first expense

### 5. Invalid Data
- **Handled by:** 
  - Client-side: Form validation with error messages
  - Server-side: Input validation on all endpoints
  - Database: Constraints on amount (> 0)

## Running Locally

```bash
# Development
streamlit run app.py

# Lint code (optional)
flake8 .
```




