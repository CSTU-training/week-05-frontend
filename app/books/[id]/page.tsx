"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Book {
  id: number;
  title: string;
  author: string;
  status: string;
  rating: number | null;
}

const STATUS_STYLES: Record<string, string> = {
  read: "bg-green-100 text-green-800",
  reading: "bg-blue-100 text-blue-800",
  "want-to-read": "bg-yellow-100 text-yellow-800",
};

function StarRating({ rating }: { rating: number | null }) {
  if (rating === null)
    return <span className="text-zinc-400 text-sm">No rating</span>;
  return (
    <span
      className="text-yellow-500 text-sm"
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${apiUrl}/books/${id}`)
      .then((res) => {
        if (!res.ok)
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        return res.json();
      })
      .then((data: Book) => setBook(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, apiUrl]);

  async function handleMarkAsRead() {
    setActionError(null);
    try {
      const res = await fetch(`${apiUrl}/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "read" }),
      });
      if (!res.ok)
        throw new Error(`Request failed: ${res.status} ${res.statusText}`);
      const updated: Book = await res.json();
      setBook(updated);
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  async function handleDelete() {
    setActionError(null);
    try {
      const res = await fetch(`${apiUrl}/books/${id}`, { method: "DELETE" });
      if (!res.ok)
        throw new Error(`Request failed: ${res.status} ${res.statusText}`);
      router.push("/books");
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-32">
        <p className="text-zinc-500 text-lg animate-pulse">Loading book…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center py-32">
        <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-4 text-center">
          <p className="font-semibold text-red-700">Failed to load book</p>
          <p className="mt-1 text-sm text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  if (!book) return null;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <button
        onClick={() => router.push("/books")}
        className="mb-6 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
      >
        ← Back to books
      </button>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {book.title}
          </h1>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
              STATUS_STYLES[book.status] ?? "bg-zinc-100 text-zinc-700"
            }`}
          >
            {book.status}
          </span>
        </div>

        <p className="mb-4 text-zinc-500 dark:text-zinc-400">{book.author}</p>

        <div className="mb-6">
          <StarRating rating={book.rating} />
        </div>

        {actionError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {actionError}
          </div>
        )}

        <div className="flex gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <button
            onClick={handleMarkAsRead}
            disabled={book.status === "read"}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark as Read
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </main>
  );
}