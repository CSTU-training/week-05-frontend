import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24">
      {/* Hero */}
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="text-5xl" role="img" aria-label="books">
          📚
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          Book Tracker
        </h1>
        <p className="max-w-md text-lg leading-relaxed text-zinc-500 dark:text-zinc-400">
          Keep track of what you're reading, what you've finished, and what's
          next on your list.
        </p>

        {/* CTAs */}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/books"
            className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            My Books
          </Link>
          <Link
            href="/books/new"
            className="rounded-lg border border-zinc-300 px-6 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            + Add a Book
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="mt-20 grid max-w-3xl gap-4 sm:grid-cols-3">
        {[
          {
            icon: "📖",
            title: "Track Status",
            desc: "Mark books as Want to Read, Reading, or Read.",
          },
          {
            icon: "⭐",
            title: "Rate Books",
            desc: "Give each book a star rating after you finish.",
          },
          {
            icon: "🗑️",
            title: "Manage Your List",
            desc: "Update or remove books as your reading evolves.",
          },
        ].map(({ icon, title, desc }) => (
          <div
            key={title}
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <span className="text-2xl" role="img" aria-label={title}>
              {icon}
            </span>
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
              {title}
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
