import { matchPath } from 'react-router-dom';

/**
 * Gere la retrocompatibilite des anciennes URLs AngularJS (hash routing).
 * Redirige les formats #/ancien-chemin vers les nouvelles routes React.
 */
export const manageRedirections = (): string | null => {
  const hash = window.location.hash;
  if (!hash || !hash.startsWith('#/')) return null;

  const hashPath = hash.substring(1);

  const redirections: Array<{
    pattern: string;
    to: (params: Record<string, string>) => string;
  }> = [
    { pattern: '/view-homeworks/:id', to: (p) => `/id/${p.id}` },
    { pattern: '/edit-homeworks/:id', to: (p) => `/id/${p.id}` },
    { pattern: '/create-homeworks', to: () => '/' },
  ];

  for (const { pattern, to } of redirections) {
    const match = matchPath(pattern, hashPath);
    if (match?.params) {
      return to(match.params as Record<string, string>);
    }
  }

  return null;
};
