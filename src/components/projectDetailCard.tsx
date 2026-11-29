import type { StripProject } from "@/lib/projectStripLayout";

const LINK_CLASS =
  "block border border-ink px-3 py-1.5 font-mono text-xs outline-offset-2 outline-ink transition-opacity hover:opacity-75 focus-visible:outline-2";

type CardLink = {
  label: string;
  href: string;
  toneClass: string;
};

function cardLinksFor({ href, githubHref }: StripProject): CardLink[] {
  const links: CardLink[] = [];
  if (href) links.push({ label: "Check it out", href, toneClass: "bg-ink text-paper" });
  if (githubHref) links.push({ label: "GitHub", href: githubHref, toneClass: "" });
  return links;
}

type ProjectDetailCardProps = {
  project: StripProject;
  fillsContainer?: boolean;
};

export function ProjectDetailCard({ project, fillsContainer = false }: ProjectDetailCardProps) {
  const { detail, role, period, labelColor } = project;
  if (!detail) return null;

  const links = cardLinksFor(project);
  const hasResults = Boolean(detail.results?.length);
  const hasHeading = Boolean(role || period);

  return (
    <article
      className={`flex w-full flex-col p-6 sm:p-8 ${
        fillsContainer ? "shrink-0 grow" : "sm:min-h-[min(36rem,70svh)]"
      }`}
      style={{ backgroundColor: labelColor }}
    >
      {hasHeading ? (
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {role ? <span className="font-medium">{role}</span> : null}
          {period ? <span className="font-mono text-xs text-ink/70">{period}</span> : null}
        </p>
      ) : null}

      <div className={`space-y-4 leading-[1.45] sm:text-[1.0625rem] ${hasHeading ? "mt-5" : ""}`}>
        {detail.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {detail.technologies?.length ? (
        <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
          {detail.technologies.map((technology) => (
            <li key={technology} className="bg-ink px-2 py-1 font-mono text-xs text-paper">
              {technology}
            </li>
          ))}
        </ul>
      ) : null}

      {detail.results?.length ? (
        <div className="mt-auto pt-10">
          <h3 className="font-mono text-xs text-ink/70">results</h3>
          <dl className="mt-3 space-y-1.5">
            {detail.results.map((result) => (
              <div
                key={result.label}
                className="flex flex-row-reverse items-baseline justify-between gap-4"
              >
                <dt className="text-right font-mono text-xs text-ink/70">{result.label}</dt>
                <dd className="text-[1.625rem] leading-[1.2] tracking-[-0.02em]">{result.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {links.length ? (
        <ul
          aria-label="Links"
          className={`flex flex-wrap gap-2 ${hasResults ? "pt-6" : "mt-auto pt-10"}`}
        >
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK_CLASS} ${link.toneClass}`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
