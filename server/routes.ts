import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const CHATWOOT_CONFIG = {
  baseURL: 'https://admin-sdr.lendario.ai',
  accountId: 1,
  token: 'T8Hh7qQUtyiaSnHSooNyCL9d',
  inboxId: 9,
  inboxName: 'deniteste'
};

export async function registerRoutes(app: Express): Promise<Server> {
  // List inboxes to verify correct inbox ID
  app.get('/api/chatwoot/inboxes', async (req, res) => {
    try {
      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/inboxes`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
      });

      const responseText = await response.text();
      console.log('Inboxes response:', response.status, responseText);

      if (!response.ok) {
        console.error('Failed to get inboxes:', response.status, responseText);
        return res.status(response.status).json({ error: responseText });
      }

      const data = JSON.parse(responseText);
      res.json(data);
    } catch (error) {
      console.error('Get inboxes error:', error);
      res.status(500).json({ error: 'Failed to get inboxes' });
    }
  });

  // Chatwoot API proxy routes
  app.post('/api/chatwoot/contacts', async (req, res) => {
    try {
      const { name, email, identifier } = req.body;
      const sourceId = identifier || `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const uniqueEmail = `user_${sourceId}@lendario.ai`;
      
      const contactData = {
        name,
        email: uniqueEmail,
        identifier: sourceId,
      };

      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
        body: JSON.stringify(contactData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Chatwoot contact creation error:', response.status, errorText);
        return res.status(response.status).json({ error: errorText });
      }

      const data = await response.json();
      res.json({ ...data, sourceId });
    } catch (error) {
      console.error('Contact creation error:', error);
      res.status(500).json({ error: 'Failed to create contact' });
    }
  });

  app.post('/api/chatwoot/conversations', async (req, res) => {
    try {
      const { contact_id, source_id } = req.body;
      
      const conversationData = {
        source_id: source_id,
        inbox_id: CHATWOOT_CONFIG.inboxId,
        contact_id: contact_id,
        status: "open",
        message: {
          content: "Olá! 👋 Bem-vindo à Academia Lend[IA]ria! Sou seu assistente inteligente e estou aqui para ajudar."
        }
      };

      console.log('Creating conversation with data:', JSON.stringify(conversationData, null, 2));

      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/conversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
        body: JSON.stringify(conversationData),
      });

      const responseText = await response.text();
      console.log('Chatwoot conversation response:', response.status, responseText);

      if (!response.ok) {
        console.error('Chatwoot conversation creation error:', response.status, responseText);
        return res.status(response.status).json({ error: responseText });
      }

      const data = JSON.parse(responseText);
      res.json(data);
    } catch (error) {
      console.error('Conversation creation error:', error);
      res.status(500).json({ error: 'Failed to create conversation' });
    }
  });

  app.get('/api/chatwoot/conversations/:conversationId/messages', async (req, res) => {
    try {
      const { conversationId } = req.params;
      
      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/conversations/${conversationId}/messages`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Chatwoot get messages error:', response.status, errorText);
        return res.status(response.status).json({ error: errorText });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Failed to get messages' });
    }
  });

  app.post('/api/chatwoot/conversations/:conversationId/messages', async (req, res) => {
    try {
      const { conversationId } = req.params;
      const { content, message_type = 'incoming', private: isPrivate = false } = req.body;
      
      const messageData = {
        content,
        message_type,
        private: isPrivate,
      };

      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Chatwoot send message error:', response.status, errorText);
        return res.status(response.status).json({ error: errorText });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  });

  app.get('/api/chatwoot/conversations/:conversationId', async (req, res) => {
    try {
      const { conversationId } = req.params;
      
      console.log(`Buscando conversa: ${conversationId}`);
      
      const response = await fetch(`${CHATWOOT_CONFIG.baseURL}/api/v1/accounts/${CHATWOOT_CONFIG.accountId}/conversations/${conversationId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'api_access_token': CHATWOOT_CONFIG.token,
        },
      });

      const responseText = await response.text();
      console.log(`Resposta da API Chatwoot (conversa ${conversationId}):`, response.status, responseText);

      if (!response.ok) {
        console.error('Chatwoot get conversation error:', response.status, responseText);
        return res.status(response.status).json({ error: responseText });
      }

      const data = JSON.parse(responseText);
      res.json(data);
    } catch (error) {
      console.error('Get conversation error:', error);
      res.status(500).json({ error: 'Failed to get conversation' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
