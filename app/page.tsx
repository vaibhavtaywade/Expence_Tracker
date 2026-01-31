'use client';

import { useState, useEffect, useCallback } from 'react';
import { ExpenseForm } from '@/components/expense-form';
import { ExpenseList } from '@/components/expense-list';
import { ExpenseFilters } from '@/components/expense-filters';
import { Expense } from '@/lib/db';
import { toast } from 'sonner';
import { Loader2, Wallet } from 'lucide-react';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (selectedCategory) {
        params.append('category', selectedCategory);
      }

      params.append('sort', sortOrder);

      const response = await fetch(`/api/expenses?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch expenses');
      }

      const data = await response.json();
      setExpenses(data.expenses || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast.error('Failed to load expenses. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, sortOrder]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleFilterChange = (category: string | null, sort: 'asc' | 'desc') => {
    setSelectedCategory(category);
    setSortOrder(sort);
  };

  const handleExpenseSuccess = () => {
    // Refetch expenses with current filters
    fetchExpenses();
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">Expense Tracker</h1>
          </div>
          <p className="text-muted-foreground">
            Track your spending and understand where your money goes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              <ExpenseForm onSuccess={handleExpenseSuccess} isLoading={submitting} />
            </div>
          </div>

          {/* Right Column: Filters and List */}
          <div className="lg:col-span-2 space-y-6">
            <ExpenseFilters
              onFilterChange={handleFilterChange}
              selectedCategory={selectedCategory}
              sortOrder={sortOrder}
            />

            {loading ? (
              <div className="bg-background border border-border rounded-lg p-12 flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Loading your expenses...</p>
                </div>
              </div>
            ) : (
              <ExpenseList expenses={expenses} total={total} isLoading={loading} />
            )}
          </div>
        </div>

        {/* Stats Footer */}
        {expenses.length > 0 && (
          <div className="mt-8 bg-background border border-border rounded-lg p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Expenses</p>
                <p className="text-2xl font-bold text-foreground">{expenses.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-primary">
                  ₹{total.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Average</p>
                <p className="text-2xl font-bold text-foreground">
                  ₹{(total / expenses.length).toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">This Period</p>
                <p className="text-2xl font-bold text-foreground">
                  {selectedCategory ? `${selectedCategory}` : 'All'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
