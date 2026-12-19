import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRandomCard, saveAttempt } from '../api/cards';
import { errorText } from '../api/client';
import CategorySelect from '../components/CategorySelect';
import FlipCard from '../components/FlipCard';
import { useAuth } from '../context/AuthContext';
import { useQueryParams } from '../hooks/useQueryParams';

export default function HomePage() {
  const { user, loading } = useAuth();
  const { get, update } = useQueryParams();
  const category = get('category');

  const [card, setCard] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const nextCard = async (excludeId) => {
    setBusy(true);
    setError('');
    try {
      setCard(await getRandomCard({ category, exclude: excludeId }));
      setFlipped(false);
    } catch (err) {
      setCard(null);
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  // new card when the category changes or the user logs in / out
  useEffect(() => {
    if (!loading) nextCard();
  }, [category, user, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = async (correct) => {
    setBusy(true);
    try {
      await saveAttempt(card.id, correct);
      await nextCard(card.id);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <div className="center">
      <div className="toolbar">
        <CategorySelect value={category} onChange={(value) => update({ category: value })} />
      </div>

      {error && <p className="error">{error}</p>}
      {/* key: a new card is mounted unflipped, so its translation never flashes */}
      {card && <FlipCard key={card.id} card={card} flipped={flipped} onFlip={() => setFlipped(!flipped)} />}

      {card && (
        <div className="actions">
          {user && flipped ? (
            <>
              <button className="danger" disabled={busy} onClick={() => answer(false)}>Didn't guess</button>
              <button className="success" disabled={busy} onClick={() => answer(true)}>Guessed</button>
            </>
          ) : user ? (
            <button onClick={() => setFlipped(true)}>Show translation</button>
          ) : (
            <button disabled={busy} onClick={() => nextCard(card.id)}>Next card</button>
          )}
        </div>
      )}

      {!user && !loading && (
        <p className="muted">
          <Link to="/signup">Sign up</Link> to add your own words and track which ones you guess.
        </p>
      )}
    </div>
  );
}
