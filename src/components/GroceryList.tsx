import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  FilterOption,
  GroceryItem as GroceryItemType,
} from '../types/grocery';
import { GroceryItem } from './GroceryItem';
import { EmptyState } from './EmptyState';

interface GroceryListProps {
  items: GroceryItemType[];
  allItemsCount: number;
  remainingCount: number;
  purchasedCount: number;
  activeFilter: FilterOption;
  isLoading: boolean;
  onTogglePurchased: (id: string) => void;
  onUpdateItem: (
    id: string,
    name: string,
    note: string,
    quantity: string
  ) => void;
  onRequestDelete: (item: GroceryItemType) => void;
  onFocusAdd: () => void;
  onClearPurchased: () => void;
  onSeedSamples: () => void;
}

export const GroceryList: React.FC<GroceryListProps> = ({
  items,
  allItemsCount,
  remainingCount,
  purchasedCount,
  activeFilter,
  isLoading,
  onTogglePurchased,
  onUpdateItem,
  onRequestDelete,
  onFocusAdd,
  onClearPurchased,
  onSeedSamples,
}) => {
  if (isLoading) {
    return (
      <div
        aria-label="Loading grocery items"
        className="space-y-2.5"
      >
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-[68px] rounded-2xl bg-white border border-stone-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  // Completely empty shopping list
  if (allItemsCount === 0) {
    return (
      <EmptyState
        variant="empty-list"
        onFocusAdd={onFocusAdd}
        onSeedSamples={onSeedSamples}
      />
    );
  }

  // Filter: To Buy, and everything has already been purchased
  if (activeFilter === 'to-buy' && remainingCount === 0) {
    return (
      <EmptyState
        variant="all-purchased"
        onFocusAdd={onFocusAdd}
        onClearPurchased={onClearPurchased}
      />
    );
  }

  // Filter: Purchased, and nothing has been checked off yet
  if (activeFilter === 'purchased' && purchasedCount === 0) {
    return <EmptyState variant="none-purchased" onFocusAdd={onFocusAdd} />;
  }

  if (activeFilter === 'all') {
    const toBuyItems = items.filter((item) => !item.isPurchased);
    const purchasedItems = items.filter((item) => item.isPurchased);

    return (
      <div className="space-y-6">
        {/* All items purchased celebratory notice while keeping items visible */}
        {toBuyItems.length === 0 && purchasedItems.length > 0 && (
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-2xl bg-[#EAF3ED] border border-[#2F6F4E]/15 text-[#255A3E]">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p className="text-sm font-medium">
                Everything on your list is in the cart!
              </p>
            </div>
            <button
              type="button"
              onClick={onClearPurchased}
              className="text-xs font-semibold underline underline-offset-4 hover:text-[#1C2420] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear Purchased
            </button>
          </div>
        )}

        {/* Remaining Items */}
        {toBuyItems.length > 0 && (
          <ul aria-label="Items to buy" className="space-y-2.5">
            {toBuyItems.map((item) => (
              <GroceryItem
                key={item.id}
                item={item}
                onTogglePurchased={onTogglePurchased}
                onUpdateItem={onUpdateItem}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </ul>
        )}

        {/* Visually Separated Purchased Section */}
        {purchasedItems.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs font-medium text-[#5C6961] tabular-nums whitespace-nowrap">
                Purchased · {purchasedItems.length}
              </span>
              <div className="h-px flex-1 bg-stone-200/80" />
            </div>
            <ul aria-label="Purchased items" className="space-y-2.5">
              {purchasedItems.map((item) => (
                <GroceryItem
                  key={item.id}
                  item={item}
                  onTogglePurchased={onTogglePurchased}
                  onUpdateItem={onUpdateItem}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <ul
      aria-label={
        activeFilter === 'to-buy' ? 'Items to buy' : 'Purchased items'
      }
      className="space-y-2.5"
    >
      {items.map((item) => (
        <GroceryItem
          key={item.id}
          item={item}
          onTogglePurchased={onTogglePurchased}
          onUpdateItem={onUpdateItem}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </ul>
  );
};
