import Link from "next/link";
import { siteContent } from "@/content/siteContent";
import redLaptop from "@/images/redLaptop.png";

// The laptop covers only part of its transparent canvas. These are its visible bounds in image pixels.
const LAPTOP_BOUNDS = { x: 327, y: 61, width: 517, height: 582 };
const laptopCropStyle = {
  aspectRatio: `${LAPTOP_BOUNDS.width} / ${LAPTOP_BOUNDS.height}`,
  backgroundImage: `url(${redLaptop.src})`,
  backgroundSize: `${(redLaptop.width / LAPTOP_BOUNDS.width) * 100}% auto`,
  backgroundPosition: [
    `${(LAPTOP_BOUNDS.x / (redLaptop.width - LAPTOP_BOUNDS.width)) * 100}%`,
    `${(LAPTOP_BOUNDS.y / (redLaptop.height - LAPTOP_BOUNDS.height)) * 100}%`,
  ].join(" "),
};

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
        className="group inline-block text-[1rem] leading-[0.98] font-semibold tracking-[-0.02em] outline-offset-4 outline-ink perspective-[40rem] focus-visible:outline-2"
      >
        <span className="relative block transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] transform-3d group-hover:rotate-y-180 group-focus-visible:rotate-y-180 motion-reduce:transition-none">
          <span className="block backface-hidden">
            <Wordmark word={first} swappedIndex={1} />
            <Wordmark word={last} swappedIndex={4} />
          </span>
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 rotate-y-180 bg-no-repeat backface-hidden"
            style={laptopCropStyle}
          />
        </span>
      </Link>
    </header>
  );
}
