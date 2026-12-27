/**
 * Resolves the canonical site origin for Supabase auth redirects.
 * Works on Vercel production (https://food-three-ruby.vercel.app),
 * Vercel preview deployments, and local development (http://localhost:3000).
 */
export function getSiteUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && configured.startsWith("http")) {
    return configured.replace(/\/+$/, "");
  }

  if (request) {
    const originHeader = request.headers.get("origin");
    if (originHeader && originHeader.startsWith("http")) {
      return originHeader.replace(/\/+$/, "");
    }

    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    if (forwardedHost) {
      return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, "");
    }

    try {
      return new URL(request.url).origin;
    } catch {
      // fall through
    }
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

/**
 * Ensures redirect paths stay inside this app (prevents open-redirect issues).
 */
export function getSafeRedirectPath(rawNext: string | null, fallback = "/"): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return fallback;
  }
  return rawNext;
}
