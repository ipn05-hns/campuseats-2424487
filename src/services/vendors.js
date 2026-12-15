import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));

export function subscribeToVendor(vendorId, onData, onError) {
  const ref = doc(db, 'vendors', vendorId);
  return onSnapshot(
    ref,
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    (err) => onError?.(err.message)
  );
}

export function subscribeToMenu(vendorId, onData, onError) {
  const colRef = collection(db, 'vendors', vendorId, 'menu');
  return onSnapshot(
    colRef,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => onError?.(err.message)
  );
}

// TODO 2: Students only see approved stalls
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true));
  return onSnapshot(q, (s) => onData(list(s)), onError);
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid));
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError);
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false));
  return onSnapshot(q, (s) => onData(list(s)), onError);
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  });
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'vendors', vendor.id), { approved: true });
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' });
  await batch.commit();
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { isOpen });

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'));
  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
  });
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available });

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId));

export async function seedDemoData(demoVendors) {
  const batch = writeBatch(db);
  for (const v of demoVendors) {
    const { id, menu = [], ...vendor } = v;
    const vendorRef = doc(db, 'vendors', id);
    batch.set(vendorRef, { ...vendor, approved: true, ownerUid: null });
    for (const item of menu) {
      const { id: itemId, ...itemData } = item;
      const itemRef = itemId
        ? doc(db, 'vendors', id, 'menu', itemId)
        : doc(collection(db, 'vendors', id, 'menu'));
      batch.set(itemRef, { ...itemData, photoUrl: itemData.photoUrl || null });
    }
  }
  await batch.commit();
}