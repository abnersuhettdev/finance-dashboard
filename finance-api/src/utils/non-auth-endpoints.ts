const nonAuthEndpoints = ['/auth', '/docs', '/webhook'];

export const isNonAuthEndPoint = (url: string, method?: string) => {
  if (method === 'OPTIONS' || method === 'HEAD') return true;
  return nonAuthEndpoints.some((endpoint) => url.startsWith(endpoint));
};
