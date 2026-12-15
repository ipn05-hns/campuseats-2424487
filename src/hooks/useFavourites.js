import { useEffect, useState } from 'react';
import { useAuth } from './useAuth.js';
import {
  subscribeToFavouriteItems,
  subscribeToFavouriteOrders,
} from '../services/favourites.js';

export function useFavourites() {
  const { user } = useAuth();
  const [favouriteItems, setFavouriteItems] = useState([]);
  const [favouriteOrders, setFavouriteOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setFavouriteItems([]);
      setFavouriteOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let itemsDone = false;
    let ordersDone = false;

    const unsubItems = subscribeToFavouriteItems(
      user.uid,
      (list) => {
        setFavouriteItems(list);
        itemsDone = true;
        if (ordersDone) setLoading(false);
      },
      (msg) => {
        setError(msg);
        setLoading(false);
      }
    );

    const unsubOrders = subscribeToFavouriteOrders(
      user.uid,
      (list) => {
        setFavouriteOrders(list);
        ordersDone = true;
        if (itemsDone) setLoading(false);
      },
      (msg) => {
        setError(msg);
        setLoading(false);
      }
    );

    return () => {
      unsubItems();
      unsubOrders();
    };
  }, [user]);

  return {
    favouriteItems,
    favouriteOrders,
    loading,
    error,
    isItemFavourited: (itemId) => favouriteItems.some((f) => f.itemId === itemId || f.id === itemId),
    isOrderFavourited: (orderId) => favouriteOrders.some((f) => f.orderId === orderId || f.id === orderId),
  };
}