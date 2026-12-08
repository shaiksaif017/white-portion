import { createFileRoute } from "@tanstack/react-router";

import { ProgramGlide } from "@/components/program-glide";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { brand } from "@/lib/brand";

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: `Our Wellness Programs in Hyderabad | ${brand.name}` },
      {
        name: "description",
        content:
          "Five personalised nutrition and wellness programs, online or in-clinic in Hyderabad: Wellness Starter, Weight Management, Women's Wellness, Body Transformation and Clinical Wellness.",
      },
      { property: "og:title", content: `Our Wellness Programs | ${brand.name}` },
    ],
  }),
  component: ProgramsPage,
});

function ProgramsPage() {
  return (
    <main>
      <SiteHeader isSolid />
      <h1 className="sr-only">Our Wellness Programs</h1>
      <ProgramGlide id="programs" />
      <SiteFooter />
    </main>
  );
}
