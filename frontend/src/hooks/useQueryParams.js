import { useSearchParams } from 'react-router-dom';

// Filters, search, sorting and page are kept in the URL (?search=...&page=2),
// so they survive a page reload and can be shared as a link.
export function useQueryParams() {
  const [params, setParams] = useSearchParams();

  const get = (key) => params.get(key) || '';

  // Empty values are removed from the URL. Changing any filter resets the page to 1.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    });
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  return { get, update, query: params.toString() };
}
