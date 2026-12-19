// Front: English word. Back: translation and example. Click to flip.
export default function FlipCard({ card, flipped, onFlip }) {
  return (
    <div className={`flip-card ${flipped ? 'flipped' : ''}`} onClick={onFlip}>
      <div className="flip-inner">
        <div className="flip-face front">
          <small className="muted">{card.category}</small>
          <h2>{card.word}</h2>
          <small className="muted">click to flip</small>
        </div>
        <div className="flip-face back">
          <h2>{card.translation}</h2>
          {card.example && <p className="muted">{card.example}</p>}
        </div>
      </div>
    </div>
  );
}
