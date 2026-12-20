import { useEffect, useState } from "react";

const STORAGE_KEY = "site-liked";

export default function LikeButton() {
  const [count, setCount] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setLiked(localStorage.getItem(STORAGE_KEY) === "1");
    } catch {}

    fetch("/api/likes")
      .then((r) => r.json())
      .then((d) => setCount(d.count))
      .catch(() => setCount(0));
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true);

    const nextLiked = !liked;
    // Optimistic update
    setLiked(nextLiked);
    setCount((c) => Math.max(0, (c ?? 0) + (nextLiked ? 1 : -1)));

    try {
      const res = await fetch("/api/likes", {
        method: nextLiked ? "POST" : "DELETE",
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setCount(data.count);
      try {
        nextLiked
          ? localStorage.setItem(STORAGE_KEY, "1")
          : localStorage.removeItem(STORAGE_KEY);
      } catch {}
    } catch {
      // Roll back on failure
      setLiked(!nextLiked);
      setCount((c) => Math.max(0, (c ?? 0) + (nextLiked ? -1 : 1)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike this website" : "Like this website"}
      className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
        liked
          ? "border-[var(--sec)] bg-[var(--sec)] text-[#101010]"
          : "border-[var(--line)] text-[var(--white)] hover:bg-[var(--white-icon-tr)]"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
      <span className="mono">{count ?? "–"}</span>
    </button>
  );
}