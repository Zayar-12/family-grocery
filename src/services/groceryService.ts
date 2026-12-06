import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { GroceryItem } from '../types/grocery';

interface GroceryItemRow {
  id: string;
  name: string;
  note: string | null;
  quantity: string | null;
  isChecked: boolean;
  created_at: string;
  created_by: string | null;
  created_by_name: string | null;
}

const SELECT_COLUMNS =
  'id, name, note, quantity, isChecked, created_at, created_by, created_by_name';

function getClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
    );
  }
  return supabase;
}

export function getDisplayName(user: User): string {
  const metaName =
    typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name.trim()
      : '';
  if (metaName) return metaName;
  if (user.email) {
    const localPart = user.email.split('@')[0]?.trim();
    if (localPart) {
      return localPart.charAt(0).toUpperCase() + localPart.slice(1);
    }
  }
  return 'Family Member';
}

function mapRowToItem(row: GroceryItemRow): GroceryItem {
  return {
    id: row.id,
    name: row.name,
    note: row.note ?? '',
    quantity: row.quantity ?? '',
    isPurchased: row.isChecked,
    createdAt: row.created_at,
    createdBy: row.created_by ?? '',
    createdByName: row.created_by_name ?? '',
  };
}

export function isMissingTableError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const err = error as { code?: string; message?: string };
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' &&
      err.message.toLowerCase().includes('grocery_items') &&
      err.message.toLowerCase().includes('does not exist'))
  );
}

export async function fetchGroceryItems(): Promise<GroceryItem[]> {
  const client = getClient();
  const { data, error } = await client
    .from('grocery_items')
    .select(SELECT_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return ((data ?? []) as GroceryItemRow[]).map(mapRowToItem);
}

export async function createGroceryItem(
  name: string,
  note: string,
  quantity: string,
  user: User
): Promise<GroceryItem> {
  const client = getClient();
  const { data, error } = await client
    .from('grocery_items')
    .insert({
      name,
      note,
      quantity,
      isChecked: false,
      created_by: user.id,
      created_by_name: getDisplayName(user),
    })
    .select(SELECT_COLUMNS)
    .single();

  if (error) throw error;
  return mapRowToItem(data as GroceryItemRow);
}

export async function seedSampleGroceryItems(
  user: User
): Promise<GroceryItem[]> {
  const client = getClient();
  const displayName = getDisplayName(user);
  const samples = [
    { name: 'Milk', note: 'Full cream', quantity: '2L', isChecked: false },
    { name: 'Eggs', note: 'Free range', quantity: '12 pack', isChecked: false },
    { name: 'Bananas', note: 'Fair trade', quantity: '1 bunch', isChecked: false },
    { name: 'Bread', note: 'Wholemeal', quantity: '1 loaf', isChecked: false },
    { name: 'Spinach', note: 'Fresh bag', quantity: '200g', isChecked: false },
    { name: 'Coffee', note: 'Medium roast', quantity: '250g', isChecked: false },
    { name: 'Greek Yogurt', note: 'Plain unsweetened', quantity: '500g', isChecked: false },
    { name: 'Oats', note: 'Rolled', quantity: '1kg', isChecked: false },
    { name: 'Chicken Breast', note: 'Organic', quantity: '500g', isChecked: false },
    { name: 'Pasta', note: 'Spaghetti', quantity: '1 pack', isChecked: false },
  ].map((item) => ({
    ...item,
    created_by: user.id,
    created_by_name: displayName,
  }));

  const { data, error } = await client
    .from('grocery_items')
    .insert(samples)
    .select(SELECT_COLUMNS);

  if (error) throw error;
  return ((data ?? []) as GroceryItemRow[]).map(mapRowToItem);
}

export async function toggleGroceryItem(
  id: string,
  isChecked: boolean
): Promise<GroceryItem> {
  const client = getClient();
  const { data, error } = await client
    .from('grocery_items')
    .update({ isChecked })
    .eq('id', id)
    .select(SELECT_COLUMNS)
    .single();

  if (error) throw error;
  return mapRowToItem(data as GroceryItemRow);
}

export async function updateGroceryItemDetails(
  id: string,
  name: string,
  note: string,
  quantity: string
): Promise<GroceryItem> {
  const client = getClient();
  const { data, error } = await client
    .from('grocery_items')
    .update({ name, note, quantity })
    .eq('id', id)
    .select(SELECT_COLUMNS)
    .single();

  if (error) throw error;
  return mapRowToItem(data as GroceryItemRow);
}

export async function deleteGroceryItem(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from('grocery_items').delete().eq('id', id);
  if (error) throw error;
}

export async function clearPurchasedGroceryItems(): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('grocery_items')
    .delete()
    .eq('isChecked', true);
  if (error) throw error;
}

export async function clearAllGroceryItems(): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('grocery_items')
    .delete()
    .not('id', 'is', null);
  if (error) throw error;
}

export function subscribeToGroceryChanges(handlers: {
  onInsert: (item: GroceryItem) => void;
  onUpdate: (item: GroceryItem) => void;
  onDelete: (id: string) => void;
}): () => void {
  const client = getClient();
  const channel = client
    .channel('family-grocery-items')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'grocery_items' },
      (payload) => {
        handlers.onInsert(mapRowToItem(payload.new as GroceryItemRow));
      }
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'grocery_items' },
      (payload) => {
        handlers.onUpdate(mapRowToItem(payload.new as GroceryItemRow));
      }
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'grocery_items' },
      (payload) => {
        const deletedId = (payload.old as { id?: string }).id;
        if (deletedId) {
          handlers.onDelete(deletedId);
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
