import React from 'react';
import { Trash2, CheckCheck } from 'lucide-react';
import type { FilterOption } from '../types/grocery';

interface FilterTabsProps {
  activeFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
  totalCount: number;
  remainingCount: number;
  purchasedCount: number;
  visibleCount: number;
  onClearPurchased: () => void;
  onRequestClearAll: () => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  activeFilter,
  onFilterChange,
  totalCount,
  remainingCount,
  purchasedCount,
  visibleCount,
  onClearPurchased,
  onRequestClearAll,
}) => {
  const tabs: Array<{ id: FilterOption; label: string; count: number }> = [
    { id: 'all', label: 'All Items', count: totalCount },
    { id: 'to-buy', label: 'To Buy', count: remainingCount },
    { id: 'purchased', label: 'Purchased', count: purchasedCount },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Segmented Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter grocery items"
          className="inline-flex items-center p-1 rounded-xl bg-stone-200/70 w-full sm:w-auto"
        >
          {tabs.map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange(tab.id)}
                className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E] ${
                  isSelected
                    ? 'bg-white text-[#1C2420] shadow-xs'
                    : 'text-[#5C6961] hover:text-[#1C2420]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-xs ${
                    isSelected ? 'text-[#2F6F4E] font-semibold' : 'text-[#5C6961]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* List Management Actions */}
        {totalCount > 0 && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {purchasedCount > 0 && (
              <button
                type="button"
                onClick={onClearPurchased}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#2F6F4E] bg-[#EAF3ED] hover:bg-[#dcecdf] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Purchased</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRequestClearAll}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#5C6961] bg-white border border-stone-200 hover:text-[#C23B3B] hover:border-[#C23B3B]/30 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C23B3B]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* Dynamic Visible Item Count */}
      <p className="text-xs font-medium text-[#5C6961] tabular-nums">
        Showing {visibleCount} {visibleCount === 1 ? 'item' : 'items'}
      </p>
    </div>
  );
};
