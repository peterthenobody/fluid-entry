import { createFileRoute } from "@tanstack/react-router";
import { OperatorApp } from "@/components/operator-app";
import { SiteFooter, SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/operator")({
  head: () => ({ meta: [{ title: "Operator · Fluid Entry" }] }),
  component: OperatorPage,
});

function OperatorPage() {
  return (
    <div>
      <SiteHeader />
      <main id="main">
        <OperatorApp />
      </main>
      <SiteFooter />
    </div>
  );
}
