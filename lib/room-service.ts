import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp, 
  getDoc,
  query,
  where,
  getDocs,
  limit
} from 'firebase/firestore';

export interface RoomData {
  hostId: string;
  streamerId: string;
  title: string;
  description: string;
  maxUsers: number;
  relay: boolean;
  parentRoom: string | null;
  isLive: boolean;
  isPrivate: boolean;
  allowedUsers: string[];
  viewersCount: number;
  createdAt: any;
}

export const createRoom = async (userId: string, title: string = '', description: string = '', maxUsers: number = 5, profile: any = null) => {
  console.log("USER UID:", userId);
  
  if (!userId) throw new Error("Usuário não autenticado");
  if (!profile || (!profile.canStream && !profile.isAdmin)) {
    throw new Error("Você não tem permissão para iniciar transmissões.");
  }
  if (profile.banned) {
    throw new Error("Sua conta está suspensa.");
  }

  // Standard structure for professional stream data
  const roomData = {
    hostId: userId,
    streamerId: userId,
    streamerName: profile?.displayName || "Usuário",
    streamerPhotoURL: profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
    streamerRegion: profile?.region || "Outra",
    title: title || "Transmissão ao Vivo",
    description: description || "",
    isLive: true,
    isPrivate: false,
    maxUsers: Number(maxUsers) || 5,
    viewersCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  console.log("ROOM DATA:", roomData);

  try {
    const docRef = await addDoc(collection(db, 'rooms'), roomData);
    console.log("Room created successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("FIRESTORE ERROR:", error);
    throw error;
  }
};

export const endRoom = async (roomId: string) => {
  console.log("Ending room:", roomId);
  const roomRef = doc(db, 'rooms', roomId);
  
  try {
    await updateDoc(roomRef, {
      isLive: false,
      endedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error ending room:", error);
    throw error;
  }
};

export const deleteRoom = async (roomId: string) => {
  console.log("Deleting room:", roomId);
  const roomRef = doc(db, 'rooms', roomId);
  
  try {
    await deleteDoc(roomRef);
    return true;
  } catch (error) {
    console.error("Error deleting room:", error);
    throw error;
  }
};

export const joinRoom = async (roomId: string, userId: string) => {
  if (!userId) throw new Error("Usuário não autenticado");
  const roomRef = doc(db, 'rooms', roomId);
  try {
    const roomSnap = await getDoc(roomRef);
    
    if (!roomSnap.exists()) throw new Error("Sala não encontrada");
    
    const data = roomSnap.data();
    return data;
  } catch (error) {
    console.error("Erro ao entrar na sala:", error);
    throw error;
  }
};

export const findAvailableRoom = async (parentRoomId: string): Promise<string> => {
  const roomsRef = collection(db, 'rooms');
  const q = query(
    roomsRef, 
    where('parentRoom', '==', parentRoomId),
    where('isLive', '==', true),
    limit(10)
  );
  
  const snap = await getDocs(q);
  for (const doc of snap.docs) {
    const data = doc.data();
    if (data.viewersCount < data.maxUsers) {
      return doc.id;
    }
  }
  
  return parentRoomId;
};

export const createRelayRoom = async (parentRoomId: string, relayUserId: string, title: string) => {
  const parentSnap = await getDoc(doc(db, 'rooms', parentRoomId));
  if (!parentSnap.exists()) throw new Error("Parent room not found");
  const parentData = parentSnap.data();

  const roomData: Partial<RoomData> = {
    hostId: relayUserId,
    streamerId: parentData.streamerId,
    title: `${title} (Relay)`,
    description: `Retransmissão de ${parentData.title}`,
    maxUsers: parentData.maxUsers,
    relay: true,
    parentRoom: parentRoomId,
    isLive: true,
    isPrivate: parentData.isPrivate,
    allowedUsers: parentData.allowedUsers || [],
    viewersCount: 0,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'rooms'), roomData);
  return docRef.id;
};
