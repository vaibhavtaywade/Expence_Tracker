import { NextResponse } from 'next/server';
import { getCategories } from '@/lib/db';

const DEFAULT_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Health & Medical',
  'Education',
  'Other',
];

export async function GET() {
  try {
    const dbCategories = getCategories();
    const allCategories = [...new Set([...DEFAULT_CATEGORIES, ...dbCategories])];
    return NextResponse.json({ categories: allCategories.sort() });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
