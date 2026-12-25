// Central place for Sanity settings, read from environment variables.
// See .env.example for what each one is.

function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

export const projectId = required(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const dataset = required(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "NEXT_PUBLIC_SANITY_DATASET",
);

// Sanity's API is versioned by date. Pinning a date keeps query behaviour
// stable; bump it deliberately when you want newer API features.
export const apiVersion = "2026-12-01";

// Read-only (Viewer) token, used only on the server to show drafts in preview.
// Never expose it to the browser: it has no NEXT_PUBLIC_ prefix on purpose.
export const readToken = process.env.SANITY_API_READ_TOKEN || undefined;
