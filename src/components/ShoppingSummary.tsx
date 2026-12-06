import React from 'react';

interface ShoppingSummaryProps {
  totalCount: number;
  purchasedCount: number;
  remainingCount: number;
}

export const ShoppingSummary: React.FC<ShoppingSummaryProps> = ({
  totalCount,
  purchasedCount,
  remainingCount,
}) => {
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((purchasedCount / totalCount) * 100);

  return (
    <section
      aria-label="Shopping summary"
      className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-[0_6px_20px_-14px_rgba(28,36,32,0.08)]"
    >
      <h1 className="font-display text-2xl sm:text-[1.65rem] font-semibold tracking-tight text-[#1C2420] leading-snug mb-1.5">
        What do we need today?
      </h1>
      <p className="text-sm text-[#5C6961] mb-6">
        Keep track of everyday essentials and check items off as you shop.
      </p>

      {/* Metrics Row */}
      <dl className="grid grid-cols-3 gap-3 py-4 border-y border-stone-200/75 mb-5">
        <div>
          <dt className="text-xs font-medium text-[#5C6961] mb-1">Total</dt>
          <dd className="font-display text-2xl font-semibold text-[#1C2420] tabular-nums">
            {totalCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[#5C6961] mb-1">Remaining</dt>
          <dd className="font-display text-2xl font-semibold text-[#2F6F4E] tabular-nums">
            {remainingCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[#5C6961] mb-1">Purchased</dt>
          <dd className="font-display text-2xl font-semibold text-[#5C6961] tabular-nums">
            {purchasedCount}
          </dd>
        </div>
      </dl>

      {/* Shopping Progress Bar */}
      <div>
        <div className="flex items-center justify-between gap-2 text-xs font-medium mb-2">
          <span className="text-[#5C6961]">Shopping progress</span>
          <span className="text-[#1C2420] tabular-nums">
            {progressPercent}% complete
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Shopping list completion progress"
          className="h-2.5 w-full rounded-full bg-[#EAF3ED] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-[#2F6F4E] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
};
