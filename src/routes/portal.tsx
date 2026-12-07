import { createFileRoute } from "@tanstack/react-router";
import { ResidentApp } from "@/components/resident-app";
import { SiteFooter, SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/portal")({
  head: () => ({ meta: [{ title: "Resident portal · Fluid Entry" }] }),
  component: PortalPage,
});

function PortalPage() {
  return (
    <div>
      <SiteHeader />
      <main id="main">
        <ResidentApp />
      </main>
      <div className="hidden lg:block">
        <SiteFooter />
      </div>
    </div>
  );
}
