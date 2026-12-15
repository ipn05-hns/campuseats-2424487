import MenuItemCard from './MenuItemCard.jsx';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { toggleFavouriteItem } from '../services/favourites.js';

function MenuList({ items }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isItemFavourited } = useFavourites();

  if (!items || items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>;
  }

  return (
    <div className="grid">
      {items.map((item) => {
        const favourited = isItemFavourited(item.id);
        return (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={addToCart}
            isFavourited={favourited}
            onToggleFavourite={
              user ? () => toggleFavouriteItem(user.uid, item, favourited) : null
            }
          />
        );
      })}
    </div>
  );
}

export default MenuList;