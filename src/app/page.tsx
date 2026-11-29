import { IntroParagraph } from "@/components/introParagraph";
import { ProjectStrip } from "@/components/projectStrip";
import { SiteHeader } from "@/components/siteHeader";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <IntroParagraph />
        <ProjectStrip />
      </main>
    </div>
  );
}
