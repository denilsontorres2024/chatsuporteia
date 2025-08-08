import { ChatwootConfig, ChatwootContact, ChatwootConversation, ChatwootMessage } from '@/types/chatwoot';

const CHATWOOT_CONFIG: ChatwootConfig = {
  baseURL: 'https://admin-sdr.lendario.ai',
  accountId: 1,
  token: 'T8Hh7qQUtyiaSnHSooNyCL9d',
  inboxId: 1,
  inboxName: 'deniteste'
};

class ChatwootService {
  private config: ChatwootConfig;

  constructor(config: ChatwootConfig) {
    this.config = config;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    // Use backend proxy to avoid CORS issues
    const url = `/api/chatwoot${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Chatwoot API Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
    }

    return response.json();
  }

  async createContact(name: string, email?: string): Promise<ChatwootContact & { sourceId: string }> {
    const sourceId = `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const contactData = {
      name,
      email: email || `user_${sourceId}@lendario.ai`,
      identifier: sourceId,
    };

    return this.makeRequest('/contacts', {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
  }

  async createConversation(contactId: number, sourceId: string): Promise<ChatwootConversation> {
    const conversationData = {
      contact_id: contactId,
      source_id: sourceId,
    };

    return this.makeRequest('/conversations', {
      method: 'POST',
      body: JSON.stringify(conversationData),
    });
  }

  async getMessages(conversationId: number): Promise<ChatwootMessage[]> {
    const response = await this.makeRequest(`/conversations/${conversationId}/messages`);
    return response.payload || [];
  }

  async sendMessage(conversationId: number, content: string): Promise<ChatwootMessage> {
    const messageData = {
      content,
      message_type: 'incoming',
      private: false,
    };

    return this.makeRequest(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getConversation(conversationId: number): Promise<ChatwootConversation> {
    try {
      console.log(`Solicitando conversa ${conversationId} via API`);
      const result = await this.makeRequest(`/conversations/${conversationId}`);
      console.log(`Resultado da API para conversa ${conversationId}:`, result);
      return result;
    } catch (error) {
      console.error(`Erro ao obter conversa ${conversationId}:`, error);
      throw error;
    }
  }
}

export const chatwootService = new ChatwootService(CHATWOOT_CONFIG);
