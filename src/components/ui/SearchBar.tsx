"use client";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  matchCount: number;
}

export function SearchBar({ value, onChange, matchCount }: SearchBarProps) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40">
      <div className="flex items-center bg-slate-800/90 backdrop-blur rounded-full border border-slate-700">
        <svg
          className="ml-4 h-4 w-4 text-slate-400 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search nodes..."
          className="bg-transparent text-white placeholder-slate-500 outline-none px-4 py-2 w-80"
        />
        <span className="text-xs text-slate-400 mr-4 shrink-0">
          {matchCount} match{matchCount !== 1 ? "es" : ""}
        </span>
      </div>
    </div>
  );
}
