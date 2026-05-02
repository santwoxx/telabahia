'use client';

import { useEffect, useRef, useState } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  addDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  serverTimestamp,
  deleteDoc,
  limit,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

const ICE_SERVERS = {
  iceServers: [
    { urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
  ],
  iceCandidatePoolSize: 10,
};

const MAX_CHILDREN = 5;

interface WebRTCHookResult {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  error: string | null;
  members: any[];
  startStreaming: () => Promise<void>;
  connectToStream: () => Promise<void>;
  setQuality: (q: '1080p' | '720p' | '480p' | 'Auto') => void;
}

export function useWebRTC(roomId: string, isStreamer: boolean, userId: string, profileLoaded: boolean): WebRTCHookResult {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [quality, setQualityState] = useState<'1080p' | '720p' | '480p' | 'Auto'>('Auto');

  // PeerConnections: 
  // 1 incoming (if viewer)
  // multiple outgoing (if streamer or relay)
  const incomingPCRef = useRef<RTCPeerConnection | null>(null);
  const outgoingPCsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const relayedStreamRef = useRef<MediaStream | null>(null);
  const hasJoinedRef = useRef(false);

  // 1. Join Room Members and Track them
  useEffect(() => {
    if (!roomId || !userId || !profileLoaded || hasJoinedRef.current) return;

    const memberDocRef = doc(db, 'rooms', roomId, 'members', userId);
    const joinRoom = async () => {
      try {
        await setDoc(memberDocRef, {
          uid: userId,
          status: 'connecting',
          parentUid: null,
          children: [],
          isRelay: false,
          connectionQuality: 100, // Best quality starts here
          joinedAt: serverTimestamp(),
          lastSeen: serverTimestamp(),
        });
        hasJoinedRef.current = true;
      } catch (e) {
        console.error("Error joining room members:", e);
        setError("Erro de permissão ao entrar na sala. Verifique sua conta.");
      }
    };
    joinRoom();

    const unsubMembers = onSnapshot(collection(db, 'rooms', roomId, 'members'), (snap) => {
      const m = snap.docs.map(d => d.data());
      setMembers(m);
    }, (err) => {
      console.warn("Unable to listen to members (Permissions?):", err);
    });

    const heartbeat = setInterval(async () => {
      let qVal = 100;
      if (incomingPCRef.current) {
        try {
          const stats = await incomingPCRef.current.getStats();
          stats.forEach(report => {
            if (report.type === 'remote-candidate' && report.roundTripTime) {
              qVal = Math.max(0, 100 - (report.roundTripTime * 200)); 
            }
          });
        } catch (e) { /* ignore stats errors */ }
      }
      
      updateDoc(memberDocRef, { 
        lastSeen: serverTimestamp(),
        connectionQuality: qVal,
        preferredQuality: quality
      }).catch(() => {});
    }, 10000);

    return () => {
      clearInterval(heartbeat);
      unsubMembers();
      deleteDoc(memberDocRef).catch(() => {});
      hasJoinedRef.current = false;
    };
  }, [roomId, userId, profileLoaded, quality]);

  const setQuality = (q: '1080p' | '720p' | '480p' | 'Auto') => {
    setQualityState(q);
    // Force immediate update
    if (userId && roomId) {
      updateDoc(doc(db, 'rooms', roomId, 'members', userId), {
        preferredQuality: q
      }).catch(() => {});
    }
  };

  // Relay Bitrate Control: Watch members and update outgoing bitrates
  useEffect(() => {
    if (!members || members.length === 0) return;

    members.forEach(member => {
      const pc = outgoingPCsRef.current.get(member.uid);
      if (pc && pc.connectionState === 'connected') {
        const senders = pc.getSenders();
        const videoSender = senders.find(s => s.track?.kind === 'video');
        
        if (videoSender) {
          const params = videoSender.getParameters();
          if (!params.encodings) params.encodings = [{}];
          
          let maxBitrate: number | undefined;
          switch (member.preferredQuality) {
            case '480p': maxBitrate = 500000; break;
            case '720p': maxBitrate = 1500000; break;
            case '1080p': maxBitrate = 4000000; break;
            default: maxBitrate = undefined;
          }

          if (params.encodings[0].maxBitrate !== maxBitrate) {
            params.encodings[0].maxBitrate = maxBitrate;
            videoSender.setParameters(params).catch(err => console.warn("Failed to set bitrate parameters:", err));
          }
        }
      }
    });
  }, [members]);

  // Core functions
  const startStreaming = async () => {
    if (!isStreamer || !roomId || !userId) return;
    
    try {
      setConnectionStatus('connecting');
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: true
      });
      
      setLocalStream(stream);
      relayedStreamRef.current = stream;
      setConnectionStatus('connected');
      
      await updateDoc(doc(db, 'rooms', roomId, 'members', userId), {
        status: 'connected',
        isRelay: true
      });
      
      // Cleanup if tracks end (user stops sharing via browser bar)
      stream.getTracks().forEach(track => {
        track.onended = () => {
          stopStreaming();
        };
      });
    } catch (err) {
      console.error("Screen capture error:", err);
      setError("Erro ao capturar tela. Verifique as permissões de transmissão.");
      setConnectionStatus('error');
    }
  };

  const stopStreaming = () => {
    localStream?.getTracks().forEach(t => t.stop());
    setLocalStream(null);
    setConnectionStatus('disconnected');
    if (userId && roomId) {
      updateDoc(doc(db, 'rooms', roomId, 'members', userId), {
        status: 'disconnected',
        isRelay: false
      }).catch(() => {});
    }
  };

  const connectToStream = async () => {
    if (isStreamer || !roomId || !userId) return;
    
    setConnectionStatus('connecting');
    try {
      // Logic to find a parent:
      const roomSnap = await getDoc(doc(db, 'rooms', roomId));
      const roomData = roomSnap.data();
      const streamerId = roomData?.streamerId;

      const membersSnap = await getDocs(query(
        collection(db, 'rooms', roomId, 'members'),
        where('status', '==', 'connected'),
        orderBy('joinedAt', 'asc')
      ));

      const potentialParents = membersSnap.docs
        .map(d => d.data())
        .filter(m => m.uid !== userId && (m.children?.length < MAX_CHILDREN || m.uid === streamerId))
        .sort((a, b) => (b.connectionQuality || 0) - (a.connectionQuality || 0));

      const parent = potentialParents[0];
      if (!parent) {
        setTimeout(connectToStream, 3000);
        return;
      }

      await initiatePeerConnection(parent.uid);
    } catch (err) {
      setError("Falha ao encontrar fonte de transmissão.");
      setConnectionStatus('error');
    }
  };

  const initiatePeerConnection = async (parentUid: string) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    incomingPCRef.current = pc;

    const rStream = new MediaStream();
    setRemoteStream(rStream);
    relayedStreamRef.current = rStream;

    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach(track => {
        rStream.addTrack(track);
      });
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'connected') {
        setConnectionStatus('connected');
        updateDoc(doc(db, 'rooms', roomId, 'members', userId), {
          status: 'connected',
          parentUid: parentUid,
          isRelay: true
        });
        updateDoc(doc(db, 'rooms', roomId, 'members', parentUid), {
          children: arrayUnion(userId)
        });
      }
    };

    const signalId = `${userId}_${parentUid}`;
    const signalRef = doc(db, 'rooms', roomId, 'signals', signalId);

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        addDoc(collection(signalRef, 'callerCandidates'), e.candidate.toJSON());
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    await setDoc(signalRef, {
      offer: { type: offer.type, sdp: offer.sdp },
      callerId: userId,
      receiverId: parentUid,
      createdAt: serverTimestamp()
    });

    onSnapshot(signalRef, async (snap) => {
      const data = snap.data();
      if (data?.answer && !pc.currentRemoteDescription) {
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
    });

    onSnapshot(collection(signalRef, 'receiverCandidates'), (snap) => {
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
        }
      });
    });

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setConnectionStatus('disconnected');
        connectToStream(); // Try reconnect
      }
    };
  };

  // Outgoing Connections Manager (Relay Logic) remains as an effect
  useEffect(() => {
    if (!roomId || !userId || !profileLoaded) return;

    const currentOutgoingPCs = outgoingPCsRef.current;
    const q = query(
      collection(db, 'rooms', roomId, 'signals'),
      where('receiverId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubSignalRequests = onSnapshot(q, (snap) => {
      snap.docChanges().forEach(async (change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          if (!data.answer) {
            handleIncomingOffer(data.callerId, data.offer, change.doc.ref);
          }
        }
      });
    }, (err) => {
      console.warn("Unable to listen to signals (Permission?):", err);
    });

    const handleIncomingOffer = async (callerId: string, offer: any, signalRef: any) => {
      if (!relayedStreamRef.current || relayedStreamRef.current.getTracks().length === 0) return;

      const pc = new RTCPeerConnection(ICE_SERVERS);
      currentOutgoingPCs.set(callerId, pc);

      relayedStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, relayedStreamRef.current!);
      });

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          addDoc(collection(signalRef, 'receiverCandidates'), e.candidate.toJSON());
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await updateDoc(signalRef, {
        answer: { type: answer.type, sdp: answer.sdp }
      });

      onSnapshot(collection(signalRef, 'callerCandidates'), (snap) => {
        snap.docChanges().forEach(change => {
          if (change.type === 'added') {
            pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
          }
        });
      });

      pc.onconnectionstatechange = () => {
        if (['disconnected', 'failed', 'closed'].includes(pc.connectionState)) {
          currentOutgoingPCs.delete(callerId);
          updateDoc(doc(db, 'rooms', roomId, 'members', userId), {
            children: arrayRemove(callerId)
          }).catch(() => {});
        }
      };
    };

    return () => {
      unsubSignalRequests();
      currentOutgoingPCs.forEach(pc => pc.close());
    };
  }, [roomId, userId, profileLoaded]);

  return { 
    localStream, 
    remoteStream, 
    connectionStatus, 
    error, 
    members,
    startStreaming,
    connectToStream,
    setQuality
  };
}
