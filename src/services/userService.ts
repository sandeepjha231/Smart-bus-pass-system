import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { OperationType } from './passService';

const COLLECTION = 'users';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'conductor' | 'admin';
  createdAt: string;
}

export const userService = {
  async getAllUsers(): Promise<UserProfile[]> {
    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  async updateUserRole(uid: string, role: 'user' | 'conductor' | 'admin'): Promise<void> {
    try {
      const userRef = doc(db, COLLECTION, uid);
      await updateDoc(userRef, { role });
    } catch (error) {
      console.error('Error updating role:', error);
      throw error;
    }
  }
};
