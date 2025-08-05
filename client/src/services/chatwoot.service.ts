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
    const url = `${this.config.baseURL}/api/v1/accounts/${this.config.accountId}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'api_access_token': this.config.token,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Chatwoot API Error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  async createContact(name: string, email?: string): Promise<ChatwootContact> {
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
      inbox_id: this.config.inboxId,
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
    return this.makeRequest(`/conversations/${conversationId}`);
  }
}

export const chatwootService = new ChatwootService(CHATWOOT_CONFIG);
