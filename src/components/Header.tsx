import React from 'react';
import { ShoppingBasket, Plus, LogOut } from 'lucide-react';

interface HeaderProps {
  userName: string;
  onQuickAddFocus: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userName,
  onQuickAddFocus,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F6]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl bg-[#EAF3ED] text-[#2F6F4E] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ShoppingBasket className="w-5 h-5" />
          </div>
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1C2420] whitespace-nowrap truncate">
            My Grocery List
          </span>
        </div>

        {/* User Info & Primary Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden sm:inline text-xs font-medium text-[#5C6961] whitespace-nowrap max-w-[160px] truncate">
            {userName}
          </span>

          <button
            type="button"
            onClick={onQuickAddFocus}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#2F6F4E] text-white text-sm font-medium hover:bg-[#255A3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F6]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Item</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-medium text-[#5C6961] hover:text-[#1C2420] hover:border-stone-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
