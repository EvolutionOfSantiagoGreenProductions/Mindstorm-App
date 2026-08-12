export interface MessageAttachment {
  name: string;
  type: 'video' | 'pdf' | 'document' | 'audio';
  sizeFormatted: string;
  previewUrl?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  originalPrompt?: string; // For enriched messages
  attachment?: MessageAttachment;
  variationStyle?: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  updatedAt: number;
  userId: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferences: {
    enrichmentEnabled: boolean;
    voiceMode: boolean;
  };
}
