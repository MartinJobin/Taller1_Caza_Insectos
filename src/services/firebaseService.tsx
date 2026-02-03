import { getFirestore, collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp, where,doc,setDoc,getDoc,updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL,StorageReference } from 'firebase/storage';
import { auth, db, storage } from '../../config/firebaseConfig';

// Interfaces
export interface ScoreData {
  id: string;
  userId: string;
  email: string;
  nick: string;
  avatarUrl: string;
  score: number;
  date: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  nick: string;
  age: number;
  avatarUrl: string;
  createdAt: any;
  lastLogin: any;
  totalGames: number;
  bestScore: number;
}



export const saveScore = async (score: number, nick: string, avatarUrl: string): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user || !user.email) return false;

    const scoresRef = collection(db, 'scores');
    
    await addDoc(scoresRef, {
      userId: user.uid,
      email: user.email,
      nick: nick,
      avatarUrl: avatarUrl,
      score: score,
      date: serverTimestamp(),
    });

    // Actualizar perfil del usuario con nueva puntuación máxima
    await updateUserProfile({
      bestScore: Math.max(await getUserBestScore(user.uid), score)
    });

    return true;
  } catch (error) {
    console.error("Error saving score:", error);
    return false;
  }
};

export const getHighScores = async (limitCount: number = 10): Promise<ScoreData[]> => {
  try {
    const scoresRef = collection(db, 'scores');
    const q = query(scoresRef, orderBy('score', 'desc'), limit(limitCount));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ScoreData));
  } catch (error) {
    console.error("Error getting scores:", error);
    return [];
  }
};

export const getUserScores = async (userId: string): Promise<ScoreData[]> => {
  try {
    const scoresRef = collection(db, 'scores');
    const q = query(scoresRef, where('userId', '==', userId), orderBy('score', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as ScoreData));
  } catch (error) {
    console.error("Error getting user scores:", error);
    return [];
  }
};

export const getUserBestScore = async (userId: string): Promise<number> => {
  try {
    const userScores = await getUserScores(userId);
    if (userScores.length > 0) {
      return userScores[0].score;
    }
    return 0;
  } catch (error) {
    console.error("Error getting user best score:", error);
    return 0;
  }
};



export const createUserProfile = async (userData: {
  uid: string;
  email: string;
  nick: string;
  age: number;
  avatarUrl: string;
}): Promise<boolean> => {
  try {
    const userProfile: UserProfile = {
      uid: userData.uid,
      email: userData.email,
      nick: userData.nick,
      age: userData.age,
      avatarUrl: userData.avatarUrl,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
      totalGames: 0,
      bestScore: 0
    };

    const userDocRef = doc(db, 'users', userData.uid);
    await setDoc(userDocRef, userProfile);
    
    console.log("✅ Perfil de usuario creado exitosamente");
    return true;
  } catch (error) {
    console.error("❌ Error creando perfil de usuario:", error);
    return false;
  }
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile:", error);
    return null;
  }
};

export const updateUserProfile = async (updates: Partial<UserProfile>): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) return false;

    const userDocRef = doc(db, 'users', user.uid);
    
    // Si se incluye lastLogin, actualizar con timestamp
    const updateData = updates.lastLogin 
      ? { ...updates, lastLogin: serverTimestamp() }
      : updates;
    
    await updateDoc(userDocRef, updateData);
    return true;
  } catch (error) {
    console.error("Error updating user profile:", error);
    return false;
  }
};

export const incrementGamesPlayed = async (): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) return false;

    const userProfile = await getUserProfile(user.uid);
    if (!userProfile) return false;

    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, {
      totalGames: (userProfile.totalGames || 0) + 1
    });

    return true;
  } catch (error) {
    console.error("Error incrementing games played:", error);
    return false;
  }
};



export const uploadUserImage = async (
  uri: string, 
  userId: string
): Promise<string> => {
  try {
    // Convertir URI a blob
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // Crear referencia en storage
    const imageName = `avatar_${userId}_${Date.now()}.jpg`;
    const storageRef = ref(storage, `avatars/${userId}/${imageName}`);
    
    // Subir imagen
    await uploadBytes(storageRef, blob);
    
    // Obtener URL de descarga
    const downloadURL = await getDownloadURL(storageRef);
    
    console.log("✅ Imagen subida exitosamente:", downloadURL);
    return downloadURL;
  } catch (error) {
    console.error("❌ Error subiendo imagen:", error);
    throw error;
  }
};

export const getDefaultAvatar = (): string => {
  return 'https://firebasestorage.googleapis.com/v0/b/caza-insecto.firebasestorage.app/o/default-avatar.png?alt=media';
};



export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (password.length < 6) {
    errors.push('Debe tener al menos 6 caracteres');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Debe tener al menos una mayúscula');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Debe tener al menos un número');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Debe tener al menos un carácter especial');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateNick = (nick: string): boolean => {
  return nick.length >= 3 && nick.length <= 20;
};

export const validateAge = (age: number): boolean => {
  return age >= 13 && age <= 120;
};