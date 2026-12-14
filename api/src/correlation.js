import { randomUUID } from "node:crypto";
import { trace } from "@opentelemetry/api";

export function correlationMiddleware(req, res, next) {
  const id = req.get("x-correlation-id") || randomUUID();
  req.correlationId = id;
  res.set("x-correlation-id", id);
  const span = trace.getActiveSpan();
  if (span) span.setAttribute("correlation.id", id);
  res.on("finish", () => {
    const traceId = span ? span.spanContext().traceId : undefined;
    console.log(JSON.stringify({
      msg: "requete", method: req.method, path: req.originalUrl,
      status: res.statusCode, correlation_id: id, trace_id: traceId,
    }));
  });
  next();
}
