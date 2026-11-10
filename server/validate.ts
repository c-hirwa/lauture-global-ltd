// Small shared helpers for validating public form submissions on the server.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trim, collapse to a string, and cap the length. */
export const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

/**
 * Honeypot check. Public forms include a hidden "website" field that people never see or fill;
 * bots that fill every field give themselves away. Callers should pretend success and do nothing.
 */
export const isBot = (body: Record<string, unknown>) => clean(body.website, 200).length > 0;
