// This coaching-service page was retired; the wellness programs replace it. Old links redirect permanently.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/sports-nutrition")({
  beforeLoad: () => {
    throw redirect({ to: "/programs", statusCode: 301 });
  },
});
