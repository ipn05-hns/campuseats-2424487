import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { CartContext } from './cart-context.js';

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', []);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...prev, { item, qty: 1, note: item.note || '' }];
    });
  };

  const changeQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId));
  };

  const setItemNote = (itemId, note) => {
    setCart((prev) =>
      prev.map((line) => (line.item.id === itemId ? { ...line, note } : line))
    );
  };

  const updateNote = setItemNote;

  const clearCart = () => {
    setCart([]);
  };

  const count = cart.reduce((acc, l) => acc + l.qty, 0);
  const total = cart.reduce((acc, l) => acc + l.item.price * l.qty, 0);

  const value = {
    cart,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    setItemNote,
    updateNote,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}