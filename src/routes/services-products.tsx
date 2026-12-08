// "Services & Products" is now just Products. Old links redirect permanently.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/services-products")({
  beforeLoad: () => {
    throw redirect({ to: "/products", statusCode: 301 });
  },
});
