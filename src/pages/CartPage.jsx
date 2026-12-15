import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { placeOrders } from '../services/orders.js';
import CartItem from '../components/CartItem.jsx';
import CheckoutForm from '../components/CheckoutForm.jsx';

export default function CartPage() {
  const { cart, total, changeQty, removeFromCart, setItemNote, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  if (cart.length === 0) {
    return <p className="muted">Your cart is empty. Pick something from a menu first.</p>;
  }

  async function handlePlaceOrder(details) {
    setError('');
    try {
      await placeOrders(user, cart, details);
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    }
  }

  return (
    <div className="cart-layout">
      <div className="card">
        <ul className="cart-list">
          {cart.map((line) => (
            <div key={line.item.id}>
              <CartItem
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
                onUpdateNote={setItemNote}
              />
              <label htmlFor={`note-${line.item.id}`} className="sr-only">
                Note for {line.item.name}
              </label>
              <input
                id={`note-${line.item.id}`}
                type="text"
                placeholder="Item note (e.g., less spicy, no ice)"
                value={line.note ?? ''}
                onChange={(e) => setItemNote(line.item.id, e.target.value)}
              />
            </div>
          ))}
        </ul>
        <p className="cart-total">Total: RM {total.toFixed(2)}</p>
      </div>
      <div>
        <CheckoutForm
          defaultName={user?.displayName ?? ''}
          onPlaceOrder={handlePlaceOrder}
        />
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}