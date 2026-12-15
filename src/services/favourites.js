import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase.js';

export function subscribeToFavouriteItems(uid, onData, onError) {
  const q = query(
    collection(db, 'users', uid, 'favouriteItems'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => onError?.(err.message)
  );
}

export async function toggleFavouriteItem(uid, item, isCurrentlyFav) {
  const ref = doc(db, 'users', uid, 'favouriteItems', item.id);
  if (isCurrentlyFav) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, {
      itemId: item.id,
      vendorId: item.vendorId ?? '',
      vendorName: item.vendorName ?? '',
      name: item.name,
      category: item.category ?? '',
      description: item.description ?? '',
      price: Number(item.price ?? 0),
      available: item.available ?? true,
      createdAt: serverTimestamp(),
    });
  }
}

export function subscribeToFavouriteOrders(uid, onData, onError) {
  const q = query(
    collection(db, 'users', uid, 'favouriteOrders'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => onError?.(err.message)
  );
}

export async function toggleFavouriteOrder(uid, order, isCurrentlyFav) {
  const ref = doc(db, 'users', uid, 'favouriteOrders', order.id);
  if (isCurrentlyFav) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, {
      orderId: order.id,
      vendorId: order.vendorId ?? '',
      vendorName: order.vendorName ?? '',
      mahallah: order.mahallah ?? '',
      total: Number(order.total ?? 0),
      items: (order.items ?? []).map((line) => ({
        itemId: line.itemId ?? line.item?.id ?? '',
        name: line.name ?? line.item?.name ?? 'Item',
        price: Number(line.price ?? line.item?.price ?? 0),
        qty: Number(line.qty ?? 1),
        note: line.note ?? '',
      })),
      createdAt: serverTimestamp(),
    });
  }
}