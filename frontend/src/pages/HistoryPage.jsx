import { useEffect, useState } from 'react';
import { errorText } from '../api/client';
import { getHistory } from '../api/history';
import Pagination from '../components/Pagination';
import { useQueryParams } from '../hooks/useQueryParams';

export default function HistoryPage() {
  const { get, update, query } = useQueryParams();
  const page = Number(get('page')) || 1;

  const [data, setData] = useState({ count: 0, results: [] });
  const [searchInput, setSearchInput] = useState(get('search'));
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    getHistory({ search: get('search'), ordering: get('ordering'), page: get('page') })
      .then(setData)
      .catch((err) => setError(errorText(err)));
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <h1>History</h1>

      <div className="toolbar">
        <form onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() }); }}>
          <input placeholder="Search word or translation" value={searchInput}
                 onChange={(e) => setSearchInput(e.target.value)} />
          <button>Search</button>
        </form>
        <select value={get('ordering')} onChange={(e) => update({ ordering: e.target.value })}>
          <option value="">Last seen first</option>
          <option value="-shown">Most shown</option>
          <option value="-guessed">Most guessed</option>
          <option value="-not_guessed">Most missed</option>
          <option value="word">A → Z</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr><th>Word</th><th>Translation</th><th>Shown</th><th>Guessed</th><th>Not guessed</th><th>Last seen</th></tr>
        </thead>
        <tbody>
          {data.results.map((h) => (
            <tr key={h.id}>
              <td>{h.word}</td>
              <td>{h.translation}</td>
              <td>{h.shown}</td>
              <td className="success-text">{h.guessed}</td>
              <td className="danger-text">{h.not_guessed}</td>
              <td>{new Date(h.last_seen).toLocaleString()}</td>
            </tr>
          ))}
          {data.results.length === 0 && (
            <tr><td colSpan={6} className="muted">Nothing yet. Answer some cards first.</td></tr>
          )}
        </tbody>
      </table>

      <Pagination count={data.count} page={page} onChange={(p) => update({ page: p })} />
    </div>
  );
}
