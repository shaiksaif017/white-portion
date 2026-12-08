// The Journal page was retired. Old links redirect permanently to Products.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/blog")({
  beforeLoad: () => {
    throw redirect({ to: "/products", statusCode: 301 });
  },
});
