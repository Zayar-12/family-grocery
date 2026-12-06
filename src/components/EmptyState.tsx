import React from 'react';
import {
  ShoppingBasket,
  CheckCircle2,
  ListChecks,
  Plus,
  CheckCheck,
} from 'lucide-react';

interface EmptyStateProps {
  variant: 'empty-list' | 'all-purchased' | 'none-purchased';
  onFocusAdd: () => void;
  onClearPurchased?: () => void;
  onSeedSamples?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  onFocusAdd,
  onClearPurchased,
  onSeedSamples,
}) => {
  if (variant === 'all-purchased') {
    return (
      <div className="bg-white rounded-2xl border border-stone-200/80 p-8 sm:p-10 text-center shadow-[0_6px_20px_-14px_rgba(28,36,32,0.08)]">
        <div
          className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-[#EAF3ED] text-[#2F6F4E] flex items-center justify-center"
          aria-hidden="true"
        >
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-semibold text-[#1C2420] mb-1.5">
          All items picked up!
        </h3>
        <p className="text-sm text-[#5C6961] max-w-sm mx-auto mb-6 leading-relaxed">
          Everything on your shopping list has been checked off. Ready for the
          checkout lane.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onClearPurchased && (
            <button
              type="button"
              onClick={onClearPurchased}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2F6F4E] text-white text-sm font-medium hover:bg-[#255A3E] transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
            >
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
              <span>Clear Purchased</span>
            </button>
          )}
          <button
            type="button"
            onClick={onFocusAdd}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F7F8F6] text-[#1C2420] border border-stone-200 text-sm font-medium hover:bg-stone-100 transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add More Items</span>
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'none-purchased') {
    return (
      <div className="bg-white rounded-2xl border border-stone-200/80 p-8 sm:p-10 text-center shadow-[0_6px_20px_-14px_rgba(28,36,32,0.08)]">
        <div
          className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-[#F7F8F6] text-[#5C6961] flex items-center justify-center"
          aria-hidden="true"
        >
          <ListChecks className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-semibold text-[#1C2420] mb-1.5">
          Nothing checked off yet
        </h3>
        <p className="text-sm text-[#5C6961] max-w-sm mx-auto leading-relaxed">
          Tap the checkbox beside any item as you place it into your shopping
          cart.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-8 sm:p-12 text-center shadow-[0_6px_20px_-14px_rgba(28,36,32,0.08)]">
      <div
        className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#EAF3ED] text-[#2F6F4E] flex items-center justify-center"
        aria-hidden="true"
      >
        <ShoppingBasket className="w-7 h-7" />
      </div>
      <h3 className="font-display text-xl font-semibold text-[#1C2420] mb-2">
        Your family grocery list is empty
      </h3>
      <p className="text-sm text-[#5C6961] max-w-sm mx-auto mb-6 leading-relaxed">
        Start adding essentials like milk, eggs, or fresh produce whenever
        anyone notices them running low at home.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onFocusAdd}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2F6F4E] text-white text-sm font-medium hover:bg-[#255A3E] transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E] focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Your First Item</span>
        </button>
        {onSeedSamples && (
          <button
            type="button"
            onClick={onSeedSamples}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F7F8F6] text-[#1C2420] border border-stone-200 text-sm font-medium hover:bg-stone-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
          >
            Add Sample Items
          </button>
        )}
      </div>
    </div>
  );
};
