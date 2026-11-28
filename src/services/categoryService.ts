import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Category } from '../types/models';

export const DEFAULT_CATEGORIES = [
  'Electronics',
  'Beverage',
  'Accessories',
  'Grocery',
  'General',
] as const;

export function normalizeCategoryName(rawName: string): {
  name: string;
  nameLower: string;
} {
  const name = rawName.trim().replace(/\s+/g, ' ');
  return {
    name,
    nameLower: name.toLowerCase(),
  };
}

/**
 * Subscribes to the current user's categories ordered alphabetically.
 */
export function subscribeToCategories(
  userId: string,
  onData: (categories: Category[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'categories'),
    orderBy('nameLower', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Category[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Category, 'id'>),
      }));
      onData(items);
    },
    (err) => onError(err)
  );
}

/**
 * Seeds default categories once per user if their categories collection is empty
 * and hasn't been initialized yet.
 */
export async function seedDefaultCategoriesIfNeeded(userId: string): Promise<void> {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists() && userSnap.data()?.categoriesSeeded === true) {
    return;
  }

  const existingSnap = await getDocs(collection(db, 'users', userId, 'categories'));
  if (!existingSnap.empty) {
    await setDoc(userRef, { categoriesSeeded: true }, { merge: true });
    return;
  }

  const batch = writeBatch(db);
  for (const label of DEFAULT_CATEGORIES) {
    const { name, nameLower } = normalizeCategoryName(label);
    const catRef = doc(collection(db, 'users', userId, 'categories'));
    batch.set(catRef, {
      name,
      nameLower,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(userRef, { categoriesSeeded: true }, { merge: true });
  await batch.commit();
}

/**
 * Creates a user-scoped category after checking case-insensitive uniqueness.
 */
export async function createCategory(
  userId: string,
  rawName: string
): Promise<Category> {
  const { name, nameLower } = normalizeCategoryName(rawName);
  if (!name) {
    throw new Error('Category name is required.');
  }

  const dupQuery = query(
    collection(db, 'users', userId, 'categories'),
    where('nameLower', '==', nameLower)
  );
  const dupSnap = await getDocs(dupQuery);
  if (!dupSnap.empty) {
    const existing = dupSnap.docs[0].data() as Omit<Category, 'id'>;
    throw new Error(`Category "${existing.name}" already exists.`);
  }

  const ref = await addDoc(collection(db, 'users', userId, 'categories'), {
    name,
    nameLower,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: ref.id, name, nameLower };
}

/**
 * Renames a category (checking case-insensitive uniqueness) and updates all
 * products belonging to that user that currently reference the old category name.
 */
export async function updateCategory(
  userId: string,
  category: Category,
  newRawName: string
): Promise<void> {
  const { name, nameLower } = normalizeCategoryName(newRawName);
  if (!name) {
    throw new Error('Category name is required.');
  }

  const dupQuery = query(
    collection(db, 'users', userId, 'categories'),
    where('nameLower', '==', nameLower)
  );
  const dupSnap = await getDocs(dupQuery);
  const conflict = dupSnap.docs.find((d) => d.id !== category.id);
  if (conflict) {
    const existing = conflict.data() as Omit<Category, 'id'>;
    throw new Error(`Category "${existing.name}" already exists.`);
  }

  const batch = writeBatch(db);
  const catRef = doc(db, 'users', userId, 'categories', category.id);
  batch.update(catRef, {
    name,
    nameLower,
    updatedAt: serverTimestamp(),
  });

  if (category.name !== name) {
    const productsQuery = query(
      collection(db, 'users', userId, 'products'),
      where('category', '==', category.name)
    );
    const productsSnap = await getDocs(productsQuery);
    for (const prodDoc of productsSnap.docs) {
      batch.update(prodDoc.ref, {
        category: name,
        updatedAt: serverTimestamp(),
      });
    }
  }

  await batch.commit();
}

/**
 * Deletes a user-scoped category and reassigns any linked products to "General".
 */
export async function deleteCategory(
  userId: string,
  category: Category,
  fallbackCategory = 'General'
): Promise<void> {
  if (category.nameLower === fallbackCategory.toLowerCase()) {
    throw new Error(`The default "${fallbackCategory}" category cannot be deleted.`);
  }

  const batch = writeBatch(db);
  const catRef = doc(db, 'users', userId, 'categories', category.id);
  batch.delete(catRef);

  const productsQuery = query(
    collection(db, 'users', userId, 'products'),
    where('category', '==', category.name)
  );
  const productsSnap = await getDocs(productsQuery);
  for (const prodDoc of productsSnap.docs) {
    batch.update(prodDoc.ref, {
      category: fallbackCategory,
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}
