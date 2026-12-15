import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useFavourites } from '../hooks/useFavourites.js';
import {
  toggleFavouriteItem,
  toggleFavouriteOrder,
} from '../services/favourites.js';
import { Loading, ErrorMessage } from '../components/Status.jsx';

export default function FavouritesPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const { favouriteItems, favouriteOrders, loading, error } = useFavourites();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;

  const handleReorder = (favOrder) => {
    (favOrder.items ?? []).forEach((line) => {
      const qty = Number(line.qty ?? 1);
      for (let i = 0; i < qty; i += 1) {
        addToCart({
          id: line.itemId,
          vendorId: favOrder.vendorId,
          vendorName: favOrder.vendorName,
          name: line.name,
          price: Number(line.price ?? 0),
          note: line.note ?? '',
          available: true,
        });
      }
    });
    navigate('/cart');
  };

  return (
    <div>
      <h2>My Favourites</h2>
      <p className="muted">Saved dishes and past orders synced to your account.</p>

      <h3 style={{ marginTop: '1.5rem' }}>Favourite Items ({favouriteItems.length})</h3>
      {favouriteItems.length === 0 ? (
        <div className="card">
          <p className="muted">No favourite items yet. Tap the heart icon on any menu item to save it here.</p>
          <Link to="/" className="btn" style={{ display: 'inline-block', width: 'auto' }}>
            Browse vendors
          </Link>
        </div>
      ) : (
        <div className="grid">
          {favouriteItems.map((item) => (
            <div key={item.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="thumb">{item.name.charAt(0)}</div>
                <button
                  type="button"
                  className="link"
                  title="Remove from favourites"
                  onClick={() => toggleFavouriteItem(user.uid, { ...item, id: item.itemId ?? item.id }, true)}
                  style={{ fontSize: '1.35rem', lineHeight: 1, color: '#b3261e' }}
                >
                  ♥
                </button>
              </div>
              {item.vendorName && (
                <span className="muted" style={{ fontSize: '0.8rem' }}>{item.vendorName}</span>
              )}
              <h4>{item.name}</h4>
              <p className="muted">{item.description}</p>
              <p><strong>RM {Number(item.price).toFixed(2)}</strong></p>
              <button
                className="btn"
                onClick={() =>
                  addToCart({
                    id: item.itemId ?? item.id,
                    vendorId: item.vendorId,
                    vendorName: item.vendorName,
                    name: item.name,
                    price: Number(item.price),
                    available: true,
                  })
                }
              >
                Add to cart
              </button>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginTop: '2rem' }}>Favourite Orders ({favouriteOrders.length})</h3>
      {favouriteOrders.length === 0 ? (
        <div className="card">
          <p className="muted">No favourite orders yet. Tap the heart icon on any order in My Orders to save it for quick reordering.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.75rem' }}>
          {favouriteOrders.map((favOrder) => (
            <div key={favOrder.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                <strong>
                  {favOrder.vendorName || 'Order'} · #{(favOrder.orderId ?? favOrder.id).slice(-4)}
                </strong>
                <button
                  type="button"
                  className="link"
                  title="Remove order from favourites"
                  onClick={() => toggleFavouriteOrder(user.uid, { ...favOrder, id: favOrder.orderId ?? favOrder.id }, true)}
                  style={{ fontSize: '1.25rem', lineHeight: 1, color: '#b3261e' }}
                >
                  ♥
                </button>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0' }}>
                {(favOrder.items ?? []).map((line, idx) => (
                  <li key={`${line.itemId}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span>
                      {line.qty}x {line.name}
                      {line.note && (
                        <em style={{ display: 'block', color: '#64748b', fontSize: '0.85rem' }}>
                          Note: &ldquo;{line.note}&rdquo;
                        </em>
                      )}
                    </span>
                    <span>RM {(Number(line.price) * Number(line.qty)).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Total: RM {Number(favOrder.total).toFixed(2)}</strong>
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => handleReorder(favOrder)}
                >
                  Reorder to cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}