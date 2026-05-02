'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signInAnonymously
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user' | 'streamer' | 'admin';
  isAdmin: boolean;
  canStream: boolean;
  isPro: boolean;
  banned: boolean;
  region?: string;
  createdAt: string;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  loginAnonymously: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string, region: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        console.log("USER:", firebaseUser);
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        try {
          unsubProfile = onSnapshot(userDocRef, async (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as UserProfile;
              console.log("USER DATA:", data);
              
              // Force isAdmin and region for the main accounts
              const adminEmails = ["natanmarinhocontanegociosofc@gmail.com", "maquinadefazerdinheiroofc@gmail.com"];
              const itabunaEmails = [
                "natanmarinhocontanegociosofc@gmail.com", 
                "maquinadefazerdinheiroofc@gmail.com",
                "brisasofc@gmail.com"
              ];

              if (firebaseUser.email && adminEmails.includes(firebaseUser.email)) {
                data.isAdmin = true;
                data.role = 'admin';
              }

              if (firebaseUser.email && itabunaEmails.includes(firebaseUser.email)) {
                data.region = 'Itabuna';
              }
              
              setProfile(data);
              setLoading(false);
            } else {
              // Create default profile for new users
              const newProfile: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || (firebaseUser.isAnonymous ? `Visitante ${firebaseUser.uid.slice(0, 4)}` : 'Usuário'),
                photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
                role: 'user',
                isAdmin: false,
                canStream: false,
                isPro: false,
                banned: false,
                region: (firebaseUser.email && [
                  "natanmarinhocontanegociosofc@gmail.com", 
                  "maquinadefazerdinheiroofc@gmail.com",
                  "brisasofc@gmail.com"
                ].includes(firebaseUser.email)) ? 'Itabuna' : 'Outra',
                createdAt: new Date().toISOString(),
              };
              
              try {
                console.log("Creating new profile for user:", firebaseUser.uid);
                await setDoc(userDocRef, newProfile);
                // The snapshot listener above will trigger and setProfile/setLoading
              } catch (err) {
                console.error("Critical error creating user profile:", err);
                setLoading(false);
              }
            }
          }, (err) => {
            console.error("Firestore Profile Error:", err);
            // If we can't even read our own profile, something is wrong with rules or connection
            setLoading(false);
          });
        } catch (e) {
          console.error("Auth Hook Error:", e);
          setLoading(false);
        }
      } else {
        setProfile(null);
        // Automatic Anonymous Login if requested
        // Catch restricted operation error (when disabled in console)
        signInAnonymously(auth).catch(e => {
          if (e.code === 'auth/admin-restricted-operation') {
            console.warn("Login Anônimo está desativado no Console do Firebase. Habilite-o em Authentication > Sign-in Method.");
          } else {
            console.error("Auto Anonymous Login Failed:", e);
          }
          setLoading(false);
        });
      }
    });

    return () => {
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const loginAnonymously = async () => {
    await signInAnonymously(auth);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const registerWithEmail = async (email: string, pass: string, name: string, region: string) => {
    const res = await createUserWithEmailAndPassword(auth, email, pass);
    if (res.user) {
      await updateProfile(res.user, { displayName: name });
      // The profile will be created by the listener above, but we can pre-emptively create it with correct region
      const userDocRef = doc(db, 'users', res.user.uid);
      const newProfile: UserProfile = {
        uid: res.user.uid,
        email: res.user.email || '',
        displayName: name,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${res.user.uid}`,
        role: 'user',
        isAdmin: false,
        canStream: false,
        isPro: false,
        banned: false,
        region: region,
        createdAt: new Date().toISOString(),
      };
      await setDoc(userDocRef, newProfile);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, loginAnonymously, loginWithEmail, registerWithEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
