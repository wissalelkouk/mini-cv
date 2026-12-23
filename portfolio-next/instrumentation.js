import { registerOTel } from "@vercel/otel";

export function register() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) return;
  registerOTel({
    serviceName: process.env.OTEL_SERVICE_NAME || "portfolio-next",
    instrumentationConfig: {
      fetch: {
        propagateContextUrls: [process.env.API_URL].filter(Boolean),
      },
    },
  });
}
