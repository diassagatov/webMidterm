import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorText } from '../api/client';
import { deleteWord, listWords } from '../api/words';
import CategorySelect from '../components/CategorySelect';
import Pagination from '../components/Pagination';
import { useQueryParams } from '../hooks/useQueryParams';

export default function WordsPage() {
  const { get, update, query } = useQueryParams();
  const page = Number(get('page')) || 1;

  const [data, setData] = useState({ count: 0, results: [] });
  const [searchInput, setSearchInput] = useState(get('search'));
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    listWords({
      search: get('search'), category: get('category'), mine: get('mine'),
      ordering: get('ordering'), page: get('page'),
    })
      .then(setData)
      .catch((err) => setError(errorText(err)));
  };

  useEffect(load, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (word) => {
    if (!window.confirm(`Delete "${word.word}"?`)) return;
    try {
      await deleteWord(word.id);
      // the last word on a page was deleted: go one page back
      if (data.results.length === 1 && page > 1) update({ page: page - 1 });
      else load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Words</h1>
        <Link className="button" to="/words/new">+ Add word</Link>
      </div>

      <div className="toolbar">
        <form onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() }); }}>
          <input placeholder="Search word or translation" value={searchInput}
                 onChange={(e) => setSearchInput(e.target.value)} />
          <button>Search</button>
        </form>
        <CategorySelect value={get('category')} onChange={(value) => update({ category: value })} />
        <select value={get('mine')} onChange={(e) => update({ mine: e.target.value })}>
          <option value="">All words</option>
          <option value="true">Only mine</option>
          <option value="false">Only built-in</option>
        </select>
        <select value={get('ordering')} onChange={(e) => update({ ordering: e.target.value })}>
          <option value="">A → Z</option>
          <option value="-word">Z → A</option>
          <option value="-created_at">Newest first</option>
          <option value="created_at">Oldest first</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr><th>Word</th><th>Translation</th><th>Category</th><th /></tr>
        </thead>
        <tbody>
          {data.results.map((w) => (
            <tr key={w.id}>
              <td>{w.word}</td>
              <td>{w.translation}</td>
              <td>{w.category}</td>
              <td className="row-actions">
                {w.is_mine ? (
                  <>
                    <Link to={`/words/${w.id}/edit`}>Edit</Link>
                    <button className="link danger-text" onClick={() => remove(w)}>Delete</button>
                  </>
                ) : <span className="muted">built-in</span>}
              </td>
            </tr>
          ))}
          {data.results.length === 0 && <tr><td colSpan={4} className="muted">No words found.</td></tr>}
        </tbody>
      </table>

      <p className="muted">{data.count} words</p>
      <Pagination count={data.count} page={page} onChange={(p) => update({ page: p })} />
    </div>
  );
}
