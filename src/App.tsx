/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  fetchGroceryItems,
  createGroceryItem,
  toggleGroceryItem,
  updateGroceryItemDetails,
  deleteGroceryItem,
  clearPurchasedGroceryItems,
  clearAllGroceryItems,
  seedSampleGroceryItems,
  subscribeToGroceryChanges,
  getDisplayName,
  isMissingTableError,
} from './services/groceryService';
import type { FilterOption, GroceryItem } from './types/grocery';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { ShoppingSummary } from './components/ShoppingSummary';
import { AddItemForm } from './components/AddItemForm';
import { FilterTabs } from './components/FilterTabs';
import { GroceryList } from './components/GroceryList';
import { ConfirmationDialog } from './components/ConfirmationDialog';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [items, setItems] = useState<GroceryItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [needsTableSetup, setNeedsTableSetup] = useState(false);

  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [itemToDelete, setItemToDelete] = useState<GroceryItem | null>(null);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const addInputRef = useRef<HTMLInputElement | null>(null);

  // Listen to Supabase authentication state
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session ?? null);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadItems = useCallback(async () => {
    if (!session) return;
    setItemsLoading(true);
    setLoadError(null);
    setNeedsTableSetup(false);
    try {
      const loaded = await fetchGroceryItems();
      setItems(loaded);
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsTableSetup(true);
        setLoadError(
          'Database table "grocery_items" was not found yet. Run the Supabase SQL setup script, then click Retry.'
        );
      } else {
        setLoadError('Unable to load your family grocery list right now.');
      }
    } finally {
      setItemsLoading(false);
    }
  }, [session]);

  // Fetch initial grocery items and subscribe to real-time updates when signed in
  useEffect(() => {
    if (!session) {
      setItems([]);
      return;
    }

    void loadItems();

    const unsubscribe = subscribeToGroceryChanges({
      onInsert: (newItem) => {
        setItems((prev) => {
          if (prev.some((item) => item.id === newItem.id)) {
            return prev;
          }
          return [newItem, ...prev];
        });
      },
      onUpdate: (updatedItem) => {
        setItems((prev) =>
          prev.map((item) =>
            item.id === updatedItem.id ? updatedItem : item
          )
        );
      },
      onDelete: (deletedId) => {
        setItems((prev) => prev.filter((item) => item.id !== deletedId));
      },
    });

    return () => {
      unsubscribe();
    };
  }, [session, loadItems]);

  // Auto-dismiss transient feedback notices
  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const totalCount = items.length;
  const purchasedCount = useMemo(
    () => items.filter((item) => item.isPurchased).length,
    [items]
  );
  const remainingCount = totalCount - purchasedCount;

  const filteredItems = useMemo(() => {
    if (activeFilter === 'to-buy') {
      return items.filter((item) => !item.isPurchased);
    }
    if (activeFilter === 'purchased') {
      return items.filter((item) => item.isPurchased);
    }
    return items;
  }, [items, activeFilter]);

  const focusAddInput = () => {
    addInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => addInputRef.current?.focus(), 120);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleAddItem = async (name: string, note: string, quantity: string) => {
    if (!session?.user) return;
    const created = await createGroceryItem(name, note, quantity, session.user);
    setItems((prev) => {
      if (prev.some((item) => item.id === created.id)) return prev;
      return [created, ...prev];
    });
    if (activeFilter === 'purchased') {
      setActiveFilter('all');
    }
  };

  const handleTogglePurchased = async (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextPurchased = !target.isPurchased;

    // Optimistic update with rollback on error
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isPurchased: nextPurchased } : item
      )
    );

    try {
      await toggleGroceryItem(id, nextPurchased);
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, isPurchased: !nextPurchased } : item
        )
      );
      setLoadError('Could not update item status. Please try again.');
    }
  };

  const handleUpdateItem = async (
    id: string,
    name: string,
    note: string,
    quantity: string
  ) => {
    const previous = items.find((item) => item.id === id);
    if (!previous) return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, name, note, quantity } : item
      )
    );

    try {
      const updated = await updateGroceryItemDetails(id, name, note, quantity);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setStatusNotice(`Updated "${name}".`);
    } catch {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? previous : item))
      );
      setLoadError('Could not save changes. Please try again.');
    }
  };

  const handleConfirmDeleteItem = async () => {
    if (!itemToDelete) return;
    const target = itemToDelete;
    setItemToDelete(null);

    const prevItems = items;
    setItems((prev) => prev.filter((item) => item.id !== target.id));

    try {
      await deleteGroceryItem(target.id);
      setStatusNotice(`Removed "${target.name}" from your list.`);
    } catch {
      setItems(prevItems);
      setLoadError('Could not delete item. Please try again.');
    }
  };

  const handleClearPurchased = async () => {
    const count = items.filter((item) => item.isPurchased).length;
    if (count === 0) return;

    const prevItems = items;
    setItems((prev) => prev.filter((item) => !item.isPurchased));
    if (activeFilter === 'purchased') {
      setActiveFilter('all');
    }

    try {
      await clearPurchasedGroceryItems();
      setStatusNotice(
        `Cleared ${count} purchased ${count === 1 ? 'item' : 'items'}.`
      );
    } catch {
      setItems(prevItems);
      setLoadError('Could not clear purchased items. Please try again.');
    }
  };

  const handleConfirmClearAll = async () => {
    setIsClearAllOpen(false);
    const prevItems = items;
    setItems([]);
    setActiveFilter('all');

    try {
      await clearAllGroceryItems();
      setStatusNotice('Cleared your entire shopping list.');
    } catch {
      setItems(prevItems);
      setLoadError('Could not clear the list. Please try again.');
    }
  };

  const handleSeedSamples = async () => {
    if (!session?.user) return;
    try {
      const inserted = await seedSampleGroceryItems(session.user);
      setItems((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const uniqueNew = inserted.filter((item) => !existingIds.has(item.id));
        return [...uniqueNew, ...prev];
      });
      setStatusNotice('Added sample grocery items.');
    } catch {
      setLoadError('Could not add sample items. Please check database setup.');
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8F6] text-[#1C2420]">
        <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-6 text-center shadow-sm">
          <h1 className="font-display text-xl font-semibold mb-2">
            Supabase Configuration Needed
          </h1>
          <p className="text-sm text-[#5C6961]">
            Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your
            environment configuration to connect your family grocery list.
          </p>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F6] text-[#5C6961] text-sm">
        Loading your family grocery list...
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  const userName = getDisplayName(session.user);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#1C2420]">
      <Header
        userName={userName}
        onQuickAddFocus={focusAddInput}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Summary & Quick Add Form */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <ShoppingSummary
              totalCount={totalCount}
              purchasedCount={purchasedCount}
              remainingCount={remainingCount}
            />
            <AddItemForm inputRef={addInputRef} onAddItem={handleAddItem} />
          </div>

          {/* Right Column: Filters & Checklist */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            <FilterTabs
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              totalCount={totalCount}
              remainingCount={remainingCount}
              purchasedCount={purchasedCount}
              visibleCount={filteredItems.length}
              onClearPurchased={handleClearPurchased}
              onRequestClearAll={() => setIsClearAllOpen(true)}
            />

            {loadError && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-red-50 border border-red-200/80 text-xs text-[#C23B3B]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="w-4 h-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="font-medium leading-relaxed">
                    {loadError}
                  </span>
                </div>
                {needsTableSetup && (
                  <button
                    type="button"
                    onClick={() => void loadItems()}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-red-200 text-[#C23B3B] font-semibold hover:bg-red-50/50 whitespace-nowrap shrink-0 cursor-pointer self-end sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}

            {statusNotice && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-xs font-medium text-[#2F6F4E] shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{statusNotice}</span>
              </div>
            )}

            <GroceryList
              items={filteredItems}
              allItemsCount={totalCount}
              remainingCount={remainingCount}
              purchasedCount={purchasedCount}
              activeFilter={activeFilter}
              isLoading={itemsLoading}
              onTogglePurchased={handleTogglePurchased}
              onUpdateItem={handleUpdateItem}
              onRequestDelete={(item) => setItemToDelete(item)}
              onFocusAdd={focusAddInput}
              onClearPurchased={handleClearPurchased}
              onSeedSamples={handleSeedSamples}
            />
          </div>
        </div>
      </main>

      {/* Single Item Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(itemToDelete)}
        title={itemToDelete ? `Delete "${itemToDelete.name}"?` : 'Delete item?'}
        description="This item will be permanently removed from your family grocery list."
        confirmLabel="Delete"
        onConfirm={handleConfirmDeleteItem}
        onCancel={() => setItemToDelete(null)}
      />

      {/* Clear Entire List Confirmation */}
      <ConfirmationDialog
        isOpen={isClearAllOpen}
        title="Clear entire shopping list?"
        description={`All ${totalCount} ${
          totalCount === 1 ? 'item' : 'items'
        } will be permanently removed for all family members.`}
        confirmLabel="Clear All"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setIsClearAllOpen(false)}
      />
    </div>
  );
}
