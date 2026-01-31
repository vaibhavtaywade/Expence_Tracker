'use client';

import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { Label } from '@/components/ui/label';

interface ExpenseFiltersProps {
  onFilterChange: (category: string | null, sort: 'asc' | 'desc') => void;
  selectedCategory: string | null;
  sortOrder: 'asc' | 'desc';
}

export function ExpenseFilters({
  onFilterChange,
  selectedCategory,
  sortOrder,
}: ExpenseFiltersProps) {
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');
        if (response.ok) {
          const data = await response.json();
          setCategories(data.categories);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryChange = (value: string) => {
    const category = value === 'all' ? null : value;
    onFilterChange(category, sortOrder);
  };

  const handleSortChange = (value: string) => {
    onFilterChange(selectedCategory, value as 'asc' | 'desc');
  };

  const handleClearFilters = () => {
    onFilterChange(null, 'desc');
  };

  const hasActiveFilters = selectedCategory !== null || sortOrder !== 'desc';

  return (
    <div className="bg-background border border-border rounded-lg p-6 space-y-4">
      <h3 className="font-semibold text-foreground">Filters & Sort</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category-filter">Filter by Category</Label>
          <Select value={selectedCategory || 'all'} onValueChange={handleCategoryChange}>
            <SelectTrigger id="category-filter">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sort-order">Sort by Date</Label>
          <Select value={sortOrder} onValueChange={handleSortChange}>
            <SelectTrigger id="sort-order">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest First</SelectItem>
              <SelectItem value="asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleClearFilters}
          className="w-full bg-transparent"
        >
          <X className="mr-2 h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}
