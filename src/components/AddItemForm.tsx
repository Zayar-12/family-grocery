import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface AddItemFormProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onAddItem: (name: string, note: string, quantity: string) => Promise<void>;
}

export const AddItemForm: React.FC<AddItemFormProps> = ({
  inputRef,
  onAddItem,
}) => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedNote = note.trim();
    const trimmedQuantity = quantity.trim();

    if (!trimmedName) {
      setError('Please enter an item name.');
      setFeedback(null);
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      await onAddItem(trimmedName, trimmedNote, trimmedQuantity);
      setName('');
      setQuantity('');
      setNote('');
      setFeedback(`Added "${trimmedName}" to your list.`);
      inputRef.current?.focus();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save item. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Add grocery item"
      className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-[0_6px_20px_-14px_rgba(28,36,32,0.08)]"
    >
      <h2 className="font-display text-lg font-semibold text-[#1C2420] mb-4">
        Add to list
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="grocery-item-name"
            className="block text-xs font-medium text-[#5C6961] mb-1.5"
          >
            Item name <span className="text-[#C23B3B]">*</span>
          </label>
          <input
            ref={inputRef}
            id="grocery-item-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Milk, Eggs, Bread"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'grocery-name-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border transition-colors focus:outline-none focus:bg-white ${
              error
                ? 'border-[#C23B3B] focus:ring-2 focus:ring-[#C23B3B]/20'
                : 'border-stone-200 focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15'
            }`}
          />
          {error && (
            <p
              id="grocery-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#C23B3B]"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div>
            <label
              htmlFor="grocery-item-quantity"
              className="block text-xs font-medium text-[#5C6961] mb-1.5"
            >
              Quantity <span className="text-[#5C6961]/75 font-normal">(optional)</span>
            </label>
            <input
              id="grocery-item-quantity"
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 2L, 12 pack"
              autoComplete="off"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 transition-colors focus:outline-none focus:bg-white focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15"
            />
          </div>

          <div>
            <label
              htmlFor="grocery-item-note"
              className="block text-xs font-medium text-[#5C6961] mb-1.5"
            >
              Note <span className="text-[#5C6961]/75 font-normal">(optional)</span>
            </label>
            <input
              id="grocery-item-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Full cream, Free range"
              autoComplete="off"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 transition-colors focus:outline-none focus:bg-white focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2F6F4E] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#255A3E] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E] focus-visible:ring-offset-2"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{submitting ? 'Saving...' : 'Add to List'}</span>
        </button>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#EAF3ED] text-[#255A3E] text-xs font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{feedback}</span>
          </div>
        )}
      </form>
    </section>
  );
};
