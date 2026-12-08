// Coaching services were retired in favour of the wellness programs. Old links redirect permanently.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/services")({
  beforeLoad: () => {
    throw redirect({ to: "/programs", statusCode: 301 });
  },
});
