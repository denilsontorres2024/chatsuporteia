import { useState, useEffect, useCallback } from 'react';
import { chatwootService } from '@/services/chatwoot.service';
import { ChatwootMessage, SessionData } from '@/types/chatwoot';
import { useToast } from '@/hooks/use-toast';

const SESSION_STORAGE_KEY = 'chatwoot_session';
const POLLING_INTERVAL = 3000; // 3 seconds

export function useChatwoot() {
  const [messages, setMessages] = useState<ChatwootMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();

  // Load session data from localStorage
  useEffect(() => {
    const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession) as SessionData;
        setSessionData(session);
      } catch (error) {
        console.error('Failed to parse saved session:', error);
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
  }, []);

  // Initialize chat session with Chatwoot
  const initializeSession = useCallback(async () => {
    if (sessionData) return sessionData;

    setIsLoading(true);
    try {
      console.log('Creating contact...');
      // Create contact with unique email
      const contactResponse = await chatwootService.createContact('admin');
      console.log('Contact created:', contactResponse);
      
      // Extract contact ID from the nested response structure
      const contactId = (contactResponse as any).payload?.contact?.id || contactResponse.id;
      const sourceId = (contactResponse as any).sourceId || `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      if (!contactId) {
        throw new Error('Contact ID not found in response');
      }
      
      console.log('Creating conversation with contactId:', contactId, 'sourceId:', sourceId);
      const conversation = await chatwootService.createConversation(contactId, sourceId);
      console.log('Conversation created:', conversation);

      const newSessionData: SessionData = {
        contactId: contactId,
        conversationId: conversation.id,
        sourceId,
      };

      // Save to localStorage
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSessionData));
      setSessionData(newSessionData);

      console.log('Session data saved:', newSessionData);
      return newSessionData;
    } catch (error) {
      console.error('Failed to initialize chat session:', error);
      toast({
        title: "Erro de Conexão",
        description: "Não foi possível inicializar o chat. Tente novamente.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [sessionData, toast]);

  // Fetch messages
  const fetchMessages = useCallback(async (conversationId: number) => {
    try {
      const fetchedMessages = await chatwootService.getMessages(conversationId);
      setMessages(fetchedMessages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !sessionData) return;

    try {
      setIsTyping(false);
      const message = await chatwootService.sendMessage(sessionData.conversationId, content.trim());
      
      // Add message to local state immediately for better UX
      setMessages(prev => [...prev, message]);
      
      // Show typing indicator for bot response
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 2000);
      
    } catch (error) {
      console.error('Failed to send message:', error);
      toast({
        title: "Erro ao Enviar",
        description: "Não foi possível enviar a mensagem. Tente novamente.",
        variant: "destructive",
      });
    }
  }, [sessionData, toast]);

  // Message polling
  useEffect(() => {
    if (!sessionData) return;

    const pollMessages = async () => {
      await fetchMessages(sessionData.conversationId);
    };

    // Initial fetch
    pollMessages();

    // Set up polling
    const interval = setInterval(pollMessages, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [sessionData, fetchMessages]);

  // Clear session (logout)
  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setSessionData(null);
    setMessages([]);
    setIsTyping(false);
  }, []);

  return {
    messages,
    isLoading,
    sessionData,
    isTyping,
    initializeSession,
    sendMessage,
    clearSession,
  };
}
