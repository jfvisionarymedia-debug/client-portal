// next-auth's parseUrl throws "Invalid URL" on new URL("") when NEXTAUTH_URL
// is present but empty. Treat empty/whitespace as unset so the library falls
// back to its defaults during prerendering. Prefer Netlify's deploy URL when
// available so callbacks resolve to the actual site.
if (!process.env.NEXTAUTH_URL || !process.env.NEXTAUTH_URL.trim()) {
  const fallback = process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (fallback) {
    process.env.NEXTAUTH_URL = fallback;
  } else {
    delete process.env.NEXTAUTH_URL;
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {}

module.exports = nextConfig
