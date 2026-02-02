import { getFirestore, collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp, DocumentData } from 'firebase/firestore';
import { auth } from '../../config/firebaseConfig';

// Interface para las puntuaciones
export interface ScoreData {
  id: string;
  userId: string;
  email: string;
  score: number;
  date: any;
}


export const saveScore = async (score: number): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user || !user.email) return false;

    const db = getFirestore();
    const scoresRef = collection(db, 'scores');
    
    await addDoc(scoresRef, {
      userId: user.uid,
      email: user.email,
      score: score,
      date: serverTimestamp(),
    });
    
    return true;
  } catch (error) {
    console.error("Error saving score:", error);
    return false;
  }
};


export const getHighScores = async (): Promise<ScoreData[]> => {
  try {
    const db = getFirestore();
    const scoresRef = collection(db, 'scores');
    const q = query(scoresRef, orderBy('score', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ScoreData[];
  } catch (error) {
    console.error("Error getting scores:", error);
    return [];
  }
};