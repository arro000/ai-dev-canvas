"use client";

import { memo, useRef, useEffect } from "react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  matchCount: number;
  totalCount: number;
}

function SearchBarInner({ value, onChange, matchCount, totalCount }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        onChange("");
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onChange]);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="relative">
        <div className="flex items-center bg-black/40 backdrop-blur-xl rounded-xl border border-white/10 px-4 py-2 gap-3 min-w-[320px]">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/40 shrink-0">
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search nodes..."
            className="bg-transparent border-none outline-none text-sm text-white/90 placeholder-white/30 w-full"
          />
          {value && (
            <span className="text-xs text-white/40 shrink-0">
              {matchCount}/{totalCount}
            </span>
          )}
        </div>
        {!value && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/20 border border-white/10 rounded px-1.5 py-0.5 pointer-events-none">
            /
          </div>
        )}
      </div>
    </div>
  );
}

export const SearchBar = memo(SearchBarInner);
