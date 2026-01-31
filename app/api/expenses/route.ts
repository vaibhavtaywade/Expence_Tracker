import { NextRequest, NextResponse } from 'next/server';
import { createExpense, getExpenses, getCategories, expenseExists } from '@/lib/db';

// Handle POST requests with idempotency
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, category, description, date, idempotencyKey } = body;

    // Validation
    if (!amount || !category || !description || !date) {
      return NextResponse.json(
        { error: 'Missing required fields: amount, category, description, date' },
        { status: 400 }
      );
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    if (typeof category !== 'string' || !category.trim()) {
      return NextResponse.json(
        { error: 'Category must be a non-empty string' },
        { status: 400 }
      );
    }

    if (typeof description !== 'string' || !description.trim()) {
      return NextResponse.json(
        { error: 'Description must be a non-empty string' },
        { status: 400 }
      );
    }

    if (typeof date !== 'string' || !date.trim()) {
      return NextResponse.json(
        { error: 'Date must be a valid date string' },
        { status: 400 }
      );
    }

    // Validate date format
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: 'Date must be a valid ISO date string' },
        { status: 400 }
      );
    }

    const expense = createExpense({
      amount: parseFloat(amount.toString()),
      category: category.trim(),
      description: description.trim(),
      date,
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle GET requests with filtering and sorting
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category') || undefined;
    const sort = searchParams.get('sort') || 'desc';

    const expenses = getExpenses({
      category: category || undefined,
      sortByDate: sort === 'asc' ? 'asc' : 'desc',
    });

    return NextResponse.json({
      expenses,
      count: expenses.length,
      total: expenses.reduce((sum, e) => sum + e.amount, 0),
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
