import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  type DocumentData
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { addDays, isAfter } from 'date-fns';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface BusPassData {
  name: string;
  category: 'student' | 'general';
  route: string;
  duration: 'weekly' | 'monthly';
}

export const passService = {
  async applyForPass(data: BusPassData) {
    if (!auth.currentUser) throw new Error('Not authenticated');

    const passId = `PASS-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const now = new Date();
    const validTo = data.duration === 'weekly' ? addDays(now, 7) : addDays(now, 30);

      const passData: DocumentData = {
      passId,
      userId: auth.currentUser.uid,
      name: data.name,
      category: data.category,
      route: data.route,
      duration: data.duration,
      validFrom: now.toISOString(),
      validTo: validTo.toISOString(),
      status: 'active',
      createdAt: serverTimestamp(),
      qrData: passId, // Explicitly passId for simple scanning
    };

    const path = `busPasses/${passId}`;
    try {
      await setDoc(doc(db, 'busPasses', passId), passData);
      return passId;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getUserPasses() {
    if (!auth.currentUser) return [];
    
    const path = 'busPasses';
    try {
      const q = query(
        collection(db, path),
        where('userId', '==', auth.currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => {
        const data = doc.data();
        // Dynamic status check
        const isActive = isAfter(new Date(data.validTo), new Date());
        return { 
          id: doc.id, 
          ...data,
          status: isActive ? 'active' : 'expired'
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async verifyPass(passId: string) {
    const path = `busPasses/${passId}`;
    try {
      const passDoc = await getDoc(doc(db, 'busPasses', passId));
      if (!passDoc.exists()) return null;
      
      const data = passDoc.data();
      const isActive = isAfter(new Date(data.validTo), new Date());
      
      return { 
        ...data,
        status: isActive ? 'active' : 'expired'
      } as any;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }
};
