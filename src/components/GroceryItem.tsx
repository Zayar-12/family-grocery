import React, { useState, useRef, useEffect } from 'react';
import { Check, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import type { GroceryItem as GroceryItemType } from '../types/grocery';

interface GroceryItemProps {
  item: GroceryItemType;
  onTogglePurchased: (id: string) => void;
  onUpdateItem: (
    id: string,
    name: string,
    note: string,
    quantity: string
  ) => void;
  onRequestDelete: (item: GroceryItemType) => void;
}

export const GroceryItem: React.FC<GroceryItemProps> = ({
  item,
  onTogglePurchased,
  onUpdateItem,
  onRequestDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQuantity, setEditQuantity] = useState(item.quantity);
  const [editNote, setEditNote] = useState(item.note);
  const [editError, setEditError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      nameInputRef.current?.focus();
    }
  }, [isEditing]);

  const startEditing = () => {
    setEditName(item.name);
    setEditQuantity(item.quantity);
    setEditNote(item.note);
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditName(item.name);
    setEditQuantity(item.quantity);
    setEditNote(item.note);
    setEditError(null);
    setIsEditing(false);
  };

  const saveEdit = () => {
    const trimmedName = editName.trim();
    const trimmedNote = editNote.trim();
    const trimmedQuantity = editQuantity.trim();

    if (!trimmedName) {
      setEditError('Item name cannot be empty.');
      nameInputRef.current?.focus();
      return;
    }

    onUpdateItem(item.id, trimmedName, trimmedNote, trimmedQuantity);
    setEditError(null);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  };

  if (isEditing) {
    return (
      <li className="bg-white rounded-2xl border border-[#2F6F4E]/40 p-4 shadow-xs">
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`edit-name-${item.id}`}
              className="block text-xs font-medium text-[#5C6961] mb-1"
            >
              Item name <span className="text-[#C23B3B]">*</span>
            </label>
            <input
              ref={nameInputRef}
              id={`edit-name-${item.id}`}
              type="text"
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                if (editError) setEditError(null);
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={Boolean(editError)}
              className={`w-full min-h-[42px] px-3 py-2 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] border focus:outline-none focus:bg-white ${
                editError
                  ? 'border-[#C23B3B]'
                  : 'border-stone-200 focus:border-[#2F6F4E]'
              }`}
            />
            {editError && (
              <p className="mt-1 flex items-center gap-1 text-xs text-[#C23B3B]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{editError}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`edit-quantity-${item.id}`}
                className="block text-xs font-medium text-[#5C6961] mb-1"
              >
                Quantity (optional)
              </label>
              <input
                id={`edit-quantity-${item.id}`}
                type="text"
                value={editQuantity}
                onChange={(e) => setEditQuantity(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. 2L, 12 pack"
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 focus:outline-none focus:bg-white focus:border-[#2F6F4E]"
              />
            </div>

            <div>
              <label
                htmlFor={`edit-note-${item.id}`}
                className="block text-xs font-medium text-[#5C6961] mb-1"
              >
                Note (optional)
              </label>
              <input
                id={`edit-note-${item.id}`}
                type="text"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add an optional note"
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 focus:outline-none focus:bg-white focus:border-[#2F6F4E]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={cancelEditing}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C6961] bg-[#F7F8F6] hover:bg-stone-200/70 transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={saveEdit}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-white bg-[#2F6F4E] hover:bg-[#255A3E] transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </li>
    );
  }

  const hasSubline = Boolean(item.note || item.createdByName);

  return (
    <li
      className={`group rounded-2xl border transition-colors ${
        item.isPurchased
          ? 'bg-[#F2F5F2] border-stone-200/70'
          : 'bg-white border-stone-200/85 shadow-[0_4px_14px_-10px_rgba(28,36,32,0.08)] hover:border-stone-300'
      }`}
    >
      <div className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
        {/* Touch-friendly Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={item.isPurchased}
          aria-label={
            item.isPurchased
              ? `Mark ${item.name} as not purchased`
              : `Mark ${item.name} as purchased`
          }
          onClick={() => onTogglePurchased(item.id)}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
        >
          <span
            className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-colors ${
              item.isPurchased
                ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white'
                : 'bg-white border-stone-300 group-hover:border-[#2F6F4E]'
            }`}
          >
            {item.isPurchased && (
              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            )}
          </span>
        </button>

        {/* Item Content */}
        <div
          onClick={() => onTogglePurchased(item.id)}
          className="flex-1 min-w-0 py-1 cursor-pointer select-none"
        >
          <p className="text-sm sm:text-base font-medium leading-snug break-words">
            <span
              className={`transition-colors ${
                item.isPurchased
                  ? 'line-through text-[#5C6961]'
                  : 'text-[#1C2420]'
              }`}
            >
              {item.name}
            </span>
            {item.quantity && (
              <span
                className={`ml-2 text-xs sm:text-sm font-normal tabular-nums ${
                  item.isPurchased
                    ? 'line-through text-[#5C6961]/75'
                    : 'text-[#2F6F4E]'
                }`}
              >
                · {item.quantity}
              </span>
            )}
          </p>
          {hasSubline && (
            <p
              className={`mt-0.5 text-xs sm:text-sm leading-snug break-words ${
                item.isPurchased ? 'text-[#5C6961]/75' : 'text-[#5C6961]'
              }`}
            >
              {item.note && (
                <span className={item.isPurchased ? 'line-through' : ''}>
                  {item.note}
                </span>
              )}
              {item.note && item.createdByName && (
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
              )}
              {item.createdByName && (
                <span className="text-xs text-[#5C6961]/80">
                  Added by {item.createdByName}
                </span>
              )}
            </p>
          )}
        </div>

        {/* Edit & Delete Actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={startEditing}
            aria-label={`Edit ${item.name}`}
            title="Edit item"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5C6961] hover:text-[#1C2420] hover:bg-stone-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E]"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onRequestDelete(item)}
            aria-label={`Delete ${item.name}`}
            title="Delete item"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5C6961] hover:text-[#C23B3B] hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C23B3B]"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
};
