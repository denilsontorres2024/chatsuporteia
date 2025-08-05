export interface ChatwootConfig {
  baseURL: string;
  accountId: number;
  token: string;
  inboxId: number;
  inboxName: string;
}

export interface ChatwootContact {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  identifier?: string;
}

export interface ChatwootConversation {
  id: number;
  account_id: number;
  inbox_id: number;
  status: 'open' | 'resolved' | 'bot';
  contact: ChatwootContact;
  messages?: ChatwootMessage[];
}

export interface ChatwootMessage {
  id: number;
  content: string;
  message_type: 'incoming' | 'outgoing';
  created_at: string;
  conversation_id: number;
  sender?: {
    id: number;
    name: string;
    type: 'user' | 'agent';
  };
  private: boolean;
}

export interface SessionData {
  contactId: number;
  conversationId: number;
  sourceId: string;
}
