import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  deleteDoc,
} from 'firebase/firestore';
import { getDb } from '../config/firebase.config.js';

const COLLECTION_NAME = 'products';

/**
 * Retrieves all product documents from Firestore.
 */
export async function getAllProducts() {
  const db = getDb();
  const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
  return querySnapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

/**
 * Retrieves a single product document by ID from Firestore, or null if not found.
 */
export async function getProductById(id) {
  const db = getDb();
  const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
  if (!docSnap.exists()) {
    return null;
  }
  return {
    id: docSnap.id,
    ...docSnap.data(),
  };
}

/**
 * Creates a new product document in Firestore and returns it with its generated ID.
 */
export async function createProduct(productData) {
  const db = getDb();
  const docRef = await addDoc(collection(db, COLLECTION_NAME), productData);
  return {
    id: docRef.id,
    ...productData,
  };
}

/**
 * Deletes a product document by ID from Firestore. Returns true if deleted, false if not found.
 */
export async function deleteProduct(id) {
  const db = getDb();
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    return false;
  }
  await deleteDoc(docRef);
  return true;
}

