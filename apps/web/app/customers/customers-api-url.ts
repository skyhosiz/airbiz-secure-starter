// RTE: Resolves browser-side customer API URLs consistently across local host variants.
// Boundary: URL selection only; does not call APIs or change server-side fetch behavior.
export function getCustomersBrowserApiUrl() {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (configuredApiUrl) {
    if (typeof window !== 'undefined') {
      try {
        const parsedApiUrl = new URL(configuredApiUrl);
        const browserHost = window.location.hostname;
        const apiHost = parsedApiUrl.hostname;
        const localhostMismatch =
          (apiHost === 'localhost' && browserHost === '127.0.0.1') ||
          (apiHost === '127.0.0.1' && browserHost === 'localhost');

        if (localhostMismatch) {
          parsedApiUrl.hostname = browserHost;
          return parsedApiUrl.toString().replace(/\/$/, '');
        }
      } catch {
        // Keep configured URL when parsing fails.
      }
    }

    return configuredApiUrl.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }

  return 'http://localhost:4000';
}
