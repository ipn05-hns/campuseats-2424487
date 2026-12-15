import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(q, (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onError)
}

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, 'orders', orderId), { status })

export async function placeOrders(user, cart, details) {
  const byVendor = new Map()
  for (const line of cart) {
    const resolvedVendorId = line.item?.vendorId ?? line.vendorId ?? ''
    const lines = byVendor.get(resolvedVendorId) ?? []
    byVendor.set(resolvedVendorId, [...lines, line])
  }

  const batch = writeBatch(db)
  for (const [groupVendorId, lines] of byVendor) {
    const firstItem = lines[0]?.item ?? {}
    const resolvedVendorId = String(groupVendorId || firstItem.vendorId || lines[0]?.vendorId || '')
    const resolvedVendorName = String(firstItem.vendorName ?? lines[0]?.vendorName ?? '')
    const resolvedVendorOwnerUid =
      firstItem.vendorOwnerUid ?? lines[0]?.vendorOwnerUid ?? null

    const ref = doc(collection(db, 'orders'))
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId: resolvedVendorId,
      vendorName: resolvedVendorName,
      vendorOwnerUid: resolvedVendorOwnerUid,
      items: lines.map(({ item, qty, note }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
        note: note ?? '',
      })),
      total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }
  await batch.commit()
}

// TODO 3: query only this student's orders by studentUid
export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, 'orders'), where('studentUid', '==', uid))
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      )
      onData(orders)
    },
    onError,
  )
}

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

// TODO 5: delete order document
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}