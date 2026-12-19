import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { errorText } from '../api/client';
import { createWord, getWord, updateWord } from '../api/words';
import CategorySelect from '../components/CategorySelect';

const EMPTY = { word: '', translation: '', example: '', category_id: '' };

// /words/new creates a word, /words/:id/edit edits one.
export default function WordFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    getWord(id)
      .then((w) => {
        if (!w.is_mine) setError('You can only edit your own words.');
        setForm({ word: w.word, translation: w.translation, example: w.example, category_id: String(w.category_id) });
      })
      .catch((err) => setError(errorText(err)));
  }, [id]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = { ...form, category_id: Number(form.category_id) };
    try {
      if (id) await updateWord(id, body);
      else await createWord(body);
      navigate('/words?mine=true');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="card-form" onSubmit={submit}>
      <h1>{id ? 'Edit word' : 'New word'}</h1>
      <label>English word<input name="word" value={form.word} onChange={change} maxLength={100} required /></label>
      <label>Translation<input name="translation" value={form.translation} onChange={change} maxLength={200} required /></label>
      <label>Example (optional)<input name="example" value={form.example} onChange={change} maxLength={300} /></label>
      <label>
        Category
        <CategorySelect value={form.category_id} emptyLabel="Choose a category" required
                        onChange={(value) => setForm({ ...form, category_id: value })} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <Link to="/words">Cancel</Link>
        <button disabled={busy}>Save</button>
      </div>
    </form>
  );
}
