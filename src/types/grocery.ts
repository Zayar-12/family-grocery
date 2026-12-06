export interface GroceryItem {
  id: string;
  name: string;
  note: string;
  quantity: string;
  isPurchased: boolean;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export type FilterOption = 'all' | 'to-buy' | 'purchased';
