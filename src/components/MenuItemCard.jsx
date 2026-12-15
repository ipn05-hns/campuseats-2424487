import { memo, useState } from 'react';
import { normalizeOrderNote } from '../features.js';

function MenuItemCard({ item, onAdd, isFavourited = false, onToggleFavourite }) {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState('');

  const handleAdd = () => {
    const cleanNote = normalizeOrderNote(note);
    onAdd({ ...item, note: cleanNote });
    setNote('');
    setShowNote(false);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="thumb">{item.name.charAt(0)}</div>
        {onToggleFavourite && (
          <button
            type="button"
            className="link"
            aria-label={isFavourited ? 'Remove from favourites' : 'Add to favourites'}
            title={isFavourited ? 'Remove from favourites' : 'Save to favourites'}
            onClick={onToggleFavourite}
            style={{
              fontSize: '1.35rem',
              lineHeight: 1,
              color: isFavourited ? '#b3261e' : '#94a3b8',
            }}
          >
            {isFavourited ? '♥' : '♡'}
          </button>
        )}
      </div>

      <span className="muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>
        {item.category}
      </span>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p><strong>RM {Number(item.price).toFixed(2)}</strong></p>

      {/* Matric Feature 7: Per-item order note */}
      <button
        type="button"
        className="link"
        style={{ color: '#00684a', margin: '0.5rem 0', display: 'block', fontSize: '0.85rem' }}
        onClick={() => setShowNote(!showNote)}
      >
        {showNote ? 'Cancel note' : '+ Add note'}
      </button>

      {showNote && (
        <textarea
          style={{ width: '100%', boxSizing: 'border-box', marginBottom: '0.5rem' }}
          placeholder="Special instructions (e.g. less sweet, no sambal)..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      )}

      <button className="btn" disabled={!item.available} onClick={handleAdd}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </div>
  );
}

export default memo(MenuItemCard);