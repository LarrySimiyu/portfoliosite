"use client";

import { motion } from "motion/react";
import { Fragment } from "react";
import { HighlightedWord } from "@/components/highlightedWord";
import { siteContent } from "@/content/siteContent";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useRotatingHighlights } from "@/hooks/useRotatingHighlights";

const TRAILING_PUNCTUATION = /^(.*?)([.,;:!?]*)$/;

const bioTokens = siteContent.bio.split(" ").map((token) => {
  const [, word = token, trailing = ""] = TRAILING_PUNCTUATION.exec(token) ?? [];
  return { word, trailing };
});
const bioWords = bioTokens.map((token) => token.word);
const keyWords = new Set<string>(siteContent.bioKeyWords);
const keyWordIndexes = bioWords.flatMap((word, index) =>
  keyWords.has(word.toLowerCase()) ? [index] : [],
);

const CALLOUT_CLASS =
  "inline-block bg-ink px-2 py-1 font-mono text-xs text-paper outline-offset-2 outline-ink focus-visible:outline-2";
const CALLOUT_DELAY_S = 1.2;

function HireCallout({ isAnimated }: { isAnimated: boolean }) {
  const { text, email } = siteContent.hireCallout;
  const linkProps = {
    href: `mailto:${email}`,
    title: `Email ${email}`,
    className: CALLOUT_CLASS,
  };

  if (!isAnimated) return <a {...linkProps}>{text}</a>;

  return (
    <motion.a
      {...linkProps}
      style={{ originX: 0 }}
      initial={{ opacity: 0, scale: 0.4, y: 0 }}
      animate={{ opacity: 1, scale: 1, y: [0, -3, 0] }}
      transition={{
        opacity: { duration: 0.15, delay: CALLOUT_DELAY_S },
        scale: { type: "spring", stiffness: 480, damping: 14, delay: CALLOUT_DELAY_S },
        y: { duration: 2.2, ease: "easeInOut", repeat: Infinity, delay: CALLOUT_DELAY_S + 0.6 },
      }}
    >
      {text}
    </motion.a>
  );
}

export function IntroParagraph() {
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const highlights = useRotatingHighlights({
    words: bioWords,
    keyWordIndexes,
    isPaused: isReducedMotion,
  });
  const { prefix, status, mood } = siteContent.currentRole;

  return (
    <section className="flex flex-1 items-center px-5 py-12 sm:px-8">
      <div className="mx-auto w-full max-w-[24em] text-[clamp(1.125rem,0.8rem+0.85vw,1.875rem)]">
        <p className="indent-[2.6em] leading-[1.32] tracking-[-0.012em] sm:indent-[5.5em]">
          {bioTokens.map((token, index) => (
            <Fragment key={index}>
              <HighlightedWord text={token.word} highlight={highlights[index]} />
              {token.trailing}
              {index < bioTokens.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
        <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[0.8125rem] text-muted sm:text-sm">
          <span>
            {prefix} <span className="text-[#d9623a]">{"{"}</span>
            <span className="text-ink">{status}</span>
            <span className="text-[#d9623a]">{"}"}</span>{" "}
            <span role="img" aria-label="sad face" className="text-ink">
              {mood}
            </span>
          </span>
          <HireCallout isAnimated={!isReducedMotion} />
        </p>
      </div>
    </section>
  );
}
