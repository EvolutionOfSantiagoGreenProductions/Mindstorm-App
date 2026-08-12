import { useState, useCallback, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  where,
  orderBy, 
  onSnapshot, 
  setDoc, 
  doc, 
  serverTimestamp,
  updateDoc,
  deleteDoc,
  getDocs
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { enrichPrompt, generateChatResponse } from '../lib/gemini';
import { Message, ChatSession, MessageAttachment } from '../types';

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
    };

    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionList = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
      setSessions(sessionList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'sessions');
    });

    return unsubscribe;
  }, [userId]);

  // Fetch messages for current session
  useEffect(() => {
    if (!sessionId) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'sessions', sessionId, 'messages'),
      where('userId', '==', userId),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messageList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(messageList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `sessions/${sessionId}/messages`);
    });

    return unsubscribe;
  }, [sessionId]);

  const clearChat = useCallback(async () => {
    if (!sessionId || !userId) return;
    try {
      const messagesRef = collection(db, 'sessions', sessionId, 'messages');
      const q = query(messagesRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref));
      await Promise.all(deletePromises);
      
      // Also update session last message
      const sessionRef = doc(db, 'sessions', sessionId);
      await updateDoc(sessionRef, {
        lastMessage: '',
        updatedAt: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sessions/${sessionId}/messages`);
    }
  }, [sessionId, userId]);

  const createSession = useCallback(async (title: string) => {
    if (!userId) return null;
    try {
      const sessionData = {
        title,
        userId,
        lastMessage: '',
        updatedAt: Date.now(),
        createdAt: Date.now()
      };
      const docRef = await addDoc(collection(db, 'sessions'), sessionData);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'sessions');
      return null;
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
    let finalPrompt = content;
    let originalPrompt = undefined;

    if (customAssistantResponse) {
      // Direct custom enriched output provided (e.g. video analysis, PDF analysis, or prompt variation)
      finalPrompt = content;
    } else if (shouldEnrich) {
      setIsEnriching(true);
      try {
        originalPrompt = content;
        finalPrompt = await enrichPrompt(content);
      } catch (error) {
        console.error('Enrichment failed:', error);
      } finally {
        setIsEnriching(false);
      }
    }

    const currentUserId = userId || auth.currentUser?.uid;

    const userMessage: Record<string, any> = {
      role: 'user',
      content: finalPrompt,
      userId: currentUserId,
      timestamp: Date.now(),
    };
    if (originalPrompt) userMessage.originalPrompt = originalPrompt;
    if (attachment) userMessage.attachment = attachment;

    try {
      const messagesRef = collection(db, 'sessions', currentSessionId, 'messages');
      await addDoc(messagesRef, userMessage);
      
      // Update session last message and timestamp
      const sessionRef = doc(db, 'sessions', currentSessionId);
      await updateDoc(sessionRef, {
        lastMessage: attachment ? `Attachment: ${attachment.name}` : finalPrompt,
        updatedAt: Date.now()
      });

      // Generate AI response or use custom assistant response
      let responseText = customAssistantResponse;
      if (!responseText) {
        const history = messages.map(m => ({
          role: m.role === 'user' ? 'user' as const : 'model' as const,
          parts: [{ text: m.content }]
        }));
        
        history.push({ role: 'user', parts: [{ text: finalPrompt }] });

        responseText = await generateChatResponse(history);
      }
      
      const assistantMessage: Record<string, any> = {
        role: 'assistant',
        content: responseText || "I encountered a synchronization error in the Mindstream.",
        userId: currentUserId,
        timestamp: Date.now(),
      };

      await addDoc(messagesRef, assistantMessage);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `sessions/${currentSessionId}/messages`);
    } finally {
      setIsLoading(false);
    }
    
    return currentSessionId;
  }, [userId, messages, createSession]);

  return { messages, sessions, sendMessage, createSession, clearChat, isLoading, isEnriching };
}
