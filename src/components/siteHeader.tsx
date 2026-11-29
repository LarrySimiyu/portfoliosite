import Link from "next/link";
import { siteContent } from "@/content/siteContent";

function Wordmark({ word, swappedIndex }: { word: string; swappedIndex: number }) {
  return (
    <span className="block">
      {word.slice(0, swappedIndex)}
      <span className="font-serif font-normal italic">{word[swappedIndex]}</span>
      {word.slice(swappedIndex + 1)}
    </span>
  );
}

export function SiteHeader() {
  const { first, last } = siteContent.name;

  return (
    <header className="px-5 pt-5 sm:px-8 sm:pt-7">
      <Link
        href="/"
        aria-label={`${first} ${last}, home`}
        className="inline-block text-[1rem] leading-[0.98] font-semibold tracking-[-0.02em] outline-offset-4 outline-ink focus-visible:outline-2"
      >
        <Wordmark word={first} swappedIndex={1} />
        <Wordmark word={last} swappedIndex={4} />
      </Link>
    </header>
  );
}
