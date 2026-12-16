export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host && ["http:", "https:"].includes(parsedOrigin.protocol);
  } catch {
    return false;
  }
}
