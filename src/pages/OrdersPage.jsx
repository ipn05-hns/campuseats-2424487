import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useMyOrders } from '../hooks/useMyOrders.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { toggleFavouriteOrder } from '../services/favourites.js';
import OrderStatus from '../components/OrderStatus.jsx';
import OrderActions from '../components/OrderActions.jsx';
import { Loading, ErrorMessage } from '../components/Status.jsx';

export default function OrdersPage() {
  const { user } = useAuth();
  const { orders, loading, error } = useMyOrders();
  const { isOrderFavourited } = useFavourites();

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>No orders yet</h2>
        <p className="muted">Your placed orders will appear here.</p>
        <Link to="/" className="btn" style={{ display: 'inline-block', width: 'auto' }}>
          Browse vendors
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="section-title">My Orders</h2>
      <p className="muted">Status updates appear here live.</p>
      <ul
        className="order-list"
        style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}
      >
        {orders.map((order, idx) => {
          const placedLabel = order.createdAt
            ? order.createdAt.toDate().toLocaleString('en-MY')
            : 'just now';
          const totalAmount = Number(order.total ?? 0).toFixed(2);
          const favourited = isOrderFavourited(order.id);

          return (
            <li key={order.id ?? idx} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                <strong>
                  {order.vendorName ? `${order.vendorName} · ` : ''}Order #{(order.id ?? '').slice(-4)}
                </strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="muted">
                    pickup {order.pickupTime}{order.mahallah ? ` (${order.mahallah})` : ''}
                  </span>
                  {user && order.id && (
                    <button
                      type="button"
                      className="link"
                      aria-label={favourited ? 'Remove order from favourites' : 'Save order to favourites'}
                      title={favourited ? 'Remove from favourites' : 'Save order to favourites'}
                      onClick={() => toggleFavouriteOrder(user.uid, order, favourited)}
                      style={{
                        fontSize: '1.25rem',
                        lineHeight: 1,
                        color: favourited ? '#b3261e' : '#94a3b8',
                      }}
                    >
                      {favourited ? '♥' : '♡'}
                    </button>
                  )}
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0' }}>
                {(order.items ?? []).map((line, lineIdx) => {
                  const itemName = line.name ?? line.item?.name ?? 'Item';
                  const itemPrice = Number(line.price ?? line.item?.price ?? 0);
                  const qty = Number(line.qty ?? 1);
                  const lineKey = line.itemId ?? line.item?.id ?? `${itemName}-${lineIdx}`;

                  return (
                    <li key={lineKey} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span>
                        {qty}x {itemName}
                        {line.note && (
                          <em style={{ display: 'block', color: '#64748b', fontSize: '0.85rem' }}>
                            Note: &ldquo;{line.note}&rdquo;
                          </em>
                        )}
                      </span>
                      <span>RM {(itemPrice * qty).toFixed(2)}</span>
                    </li>
                  );
                })}
              </ul>

              <p className="muted">Placed {placedLabel}</p>
              <p className="price" style={{ fontWeight: 'bold', marginTop: '0.5rem' }}>
                RM {totalAmount}
              </p>

              <OrderStatus status={order.status} />
              {order.status === 'Received' && <OrderActions order={order} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}