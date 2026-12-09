// Client Stories is hidden until there are real stories shared with each client's written
// permission. The earlier sample testimonials were not real clients and were removed.
// Temporary redirect (302) so the page can come back later at the same address.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/stories")({
  beforeLoad: () => {
    throw redirect({ to: "/about", statusCode: 302 });
  },
});
