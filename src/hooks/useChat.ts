import { useState, useCallback, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  getDocs 
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { enrichPrompt, generateChatResponse } from '../lib/gemini';
import { Message, ChatSession, MessageAttachment } from '../types';

// Local storage fallback helpers for quota resilience
function getLocalSessionsKey(userId: string): string {
  return `mindstorm_sessions_${userId}`;
}

function getLocalMessagesKey(sessionId: string): string {
  return `mindstorm_messages_${sessionId}`;
}

function readLocalSessions(userId: string): ChatSession[] {
  try {
    const data = localStorage.getItem(getLocalSessionsKey(userId));
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function writeLocalSessions(userId: string, sessions: ChatSession[]) {
  try {
    localStorage.setItem(getLocalSessionsKey(userId), JSON.stringify(sessions));
  } catch {
    // Ignore quota
  }
}

function readLocalMessages(sessionId: string): Message[] {
  try {
    const data = localStorage.getItem(getLocalMessagesKey(sessionId));
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function writeLocalMessages(sessionId: string, messages: Message[]) {
  try {
    localStorage.setItem(getLocalMessagesKey(sessionId), JSON.stringify(messages));
  } catch {
    // Ignore quota
  }
}

export function useChat(userId: string | undefined, sessionId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);

  // Fetch sessions for user
  useEffect(() => {
    if (!userId) {
      setSessions([]);
      return;
    }

    // Initialize with local cache immediately for zero latency
    const cachedSessions = readLocalSessions(userId);
    if (cachedSessions.length > 0) {
      setSessions(cachedSessions);
    }

    let unsubscribe = () => {};
    try {
      const q = query(
        collection(db, 'sessions'),
        where('userId', '==', userId),
        orderBy('updatedAt', 'desc')
      );

      unsubscribe = onSnapshot(q, (snapshot) => {
        const sessionList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ChatSession));
        if (sessionList.length > 0) {
          setSessions(sessionList);
          writeLocalSessions(userId, sessionList);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'sessions');
        // On quota/offline, ensure local cache is loaded
        setSessions(readLocalSessions(userId));
      });
    } catch {
      setSessions(readLocalSessions(userId));
    }

    return () => {
      try {
        unsubscribe();
      } catch {
        // Ignore
      }
    };
  }, [userId]);

  // Fetch messages for current session
  useEffect(() => {
    if (!sessionId) {
      setMessages([]);
      return;
    }

    // Load local messages first
    const cached = readLocalMessages(sessionId);
    if (cached.length > 0) {
      setMessages(cached);
    }

    let unsubscribe = () => {};
    try {
      const q = query(
        collection(db, 'sessions', sessionId, 'messages'),
        where('userId', '==', userId),
        orderBy('timestamp', 'asc')
      );

      unsubscribe = onSnapshot(q, (snapshot) => {
        const messageList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Message));
        if (messageList.length > 0) {
          setMessages(messageList);
          writeLocalMessages(sessionId, messageList);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `sessions/${sessionId}/messages`);
        setMessages(readLocalMessages(sessionId));
      });
    } catch {
      setMessages(readLocalMessages(sessionId));
    }

    return () => {
      try {
        unsubscribe();
      } catch {
        // Ignore
      }
    };
  }, [sessionId, userId]);

  const clearChat = useCallback(async () => {
    if (!sessionId || !userId) return;
    
    // Clear locally first
    writeLocalMessages(sessionId, []);
    setMessages([]);

    const currentSessions = readLocalSessions(userId);
    const updated = currentSessions.map(s => s.id === sessionId ? { ...s, lastMessage: '', updatedAt: Date.now() } : s);
    writeLocalSessions(userId, updated);
    setSessions(updated);

    try {
      const messagesRef = collection(db, 'sessions', sessionId, 'messages');
      const q = query(messagesRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref));
      await Promise.all(deletePromises);
      
      const sessionRef = doc(db, 'sessions', sessionId);
      await updateDoc(sessionRef, {
        lastMessage: '',
        updatedAt: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sessions/${sessionId}/messages`);
    }
  }, [sessionId, userId]);

  const createSession = useCallback(async (title: string): Promise<string | null> => {
    if (!userId) return null;
    const localId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const sessionData: ChatSession = {
      id: localId,
      title,
      userId,
      lastMessage: '',
      updatedAt: Date.now(),
    };

    // Save locally
    const currentSessions = readLocalSessions(userId);
    const nextSessions = [sessionData, ...currentSessions];
    writeLocalSessions(userId, nextSessions);
    setSessions(nextSessions);

    try {
      const docRef = await addDoc(collection(db, 'sessions'), {
        title,
        userId,
        lastMessage: '',
        updatedAt: sessionData.updatedAt,
      });
      // Update with remote ID if created
      const syncedSessions = nextSessions.map(s => s.id === localId ? { ...s, id: docRef.id } : s);
      writeLocalSessions(userId, syncedSessions);
      setSessions(syncedSessions);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'sessions');
      // Return local ID on quota error so user can proceed uninterrupted
      return localId;
    }
  }, [userId]);

  const sendMessage = useCallback(async (
    content: string, 
    targetSessionId: string | null, 
    shouldEnrich = true,
    attachment?: MessageAttachment,
    customAssistantResponse?: string
  ) => {
    if ((!content.trim() && !attachment) || !userId) return;

    let currentSessionId = targetSessionId;
    
    // If no session, create one first
    if (!currentSessionId) {
      const sessionTitle = attachment 
        ? `[${attachment.type.toUpperCase()}] ${attachment.name}` 
        : content.substring(0, 30) + '...';
      const newId = await createSession(sessionTitle);
      if (!newId) return;
      currentSessionId = newId;
    }

    setIsLoading(true);
    const originalInput = content;
    let enrichedOutput: string | undefined = customAssistantResponse;

    if (!customAssistantResponse && shouldEnrich) {
      setIsEnriching(true);
      try {
        enrichedOutput = await enrichPrompt(originalInput);
      } catch {
        // Fallback handled inside enrichPrompt
      } finally {
        setIsEnriching(false);
      }
    }

    const currentUserId = userId || auth.currentUser?.uid || 'anonymous';
    const userMsgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Store user's actual input prompt for clear conversational readability
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: originalInput,
      timestamp: Date.now(),
      originalPrompt: originalInput,
      ...(attachment ? { attachment } : {}),
    };

    // Optimistically update local message state & cache
    const currentMsgs = readLocalMessages(currentSessionId);
    const msgsWithUser = [...currentMsgs, userMessage];
    writeLocalMessages(currentSessionId, msgsWithUser);
    setMessages(msgsWithUser);

    // Update local session
    const localSessions = readLocalSessions(currentUserId);
    const updatedSessions = localSessions.map(s => 
      s.id === currentSessionId 
        ? { ...s, lastMessage: attachment ? `Attachment: ${attachment.name}` : originalInput, updatedAt: Date.now() } 
        : s
    );
    writeLocalSessions(currentUserId, updatedSessions);
    setSessions(updatedSessions);

    // Try syncing user message to Firestore
    try {
      const messagesRef = collection(db, 'sessions', currentSessionId, 'messages');
      await addDoc(messagesRef, {
        role: userMessage.role,
        content: userMessage.content,
        userId: currentUserId,
        timestamp: userMessage.timestamp,
        ...(userMessage.originalPrompt ? { originalPrompt: userMessage.originalPrompt } : {}),
      });

      const sessionRef = doc(db, 'sessions', currentSessionId);
      await updateDoc(sessionRef, {
        lastMessage: attachment ? `Attachment: ${attachment.name}` : originalInput,
        updatedAt: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `sessions/${currentSessionId}/messages`);
    }

    // Generate enriched assistant response
    let responseText = enrichedOutput;
    if (!responseText) {
      try {
        const history = msgsWithUser.map(m => ({
          role: m.role === 'user' ? 'user' as const : 'model' as const,
          parts: [{ text: m.content }]
        }));
        responseText = await generateChatResponse(history);
      } catch {
        responseText = await enrichPrompt(originalInput);
      }
    }

    const assistantMsgId = `msg_asst_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const assistantMessage: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: responseText || "MindStorm synthesis complete.",
      timestamp: Date.now(),
    };

    // Update local cache and state with assistant message
    const msgsWithAssistant = [...msgsWithUser, assistantMessage];
    writeLocalMessages(currentSessionId, msgsWithAssistant);
    setMessages(msgsWithAssistant);

    // Try remote Firestore sync for assistant message
    try {
      const messagesRef = collection(db, 'sessions', currentSessionId, 'messages');
      await addDoc(messagesRef, {
        role: assistantMessage.role,
        content: assistantMessage.content,
        userId: currentUserId,
        timestamp: assistantMessage.timestamp,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `sessions/${currentSessionId}/messages`);
    } finally {
      setIsLoading(false);
    }
    
    return currentSessionId;
  }, [userId, createSession]);

  return { messages, sessions, sendMessage, createSession, clearChat, isLoading, isEnriching };
}
