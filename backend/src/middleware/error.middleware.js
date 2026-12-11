export default function errorMiddleware(err, req, res, next)
{
  if (res.headersSent)
    return next(err);

  if (err.type === "entity.parse.failed")
    return res.status(400).json({ status: "error", message: "Invalid JSON body" });

  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);

  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : "Internal server error";
  return res.status(status).json({ status: "error", message });
}
