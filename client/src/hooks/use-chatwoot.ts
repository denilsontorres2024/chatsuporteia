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

  // Initialize chat session with fallback to local mode
  const initializeSession = useCallback(async () => {
    if (sessionData) return sessionData;

    setIsLoading(true);
    try {
      console.log('Initializing chat session...');
      
      // Create a simple local session for now
      const sourceId = `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newSessionData: SessionData = {
        contactId: 1,
        conversationId: 1,
        sourceId,
      };

      // Save to localStorage
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSessionData));
      setSessionData(newSessionData);

      console.log('Local session initialized:', newSessionData);
      
      // Add welcome message to local state
      const welcomeMessage = {
        id: 1,
        content: "Olá! 👋 Bem-vindo à Academia Lend[IA]ria! Sou seu assistente inteligente e estou aqui para ajudar com suas dúvidas sobre nossos cursos, metodologias e muito mais.",
        message_type: 'outgoing' as const,
        created_at: new Date().toISOString(),
        conversation_id: 1,
        sender: {
          id: 1,
          name: 'Assistente IA',
          type: 'agent' as const
        },
        private: false
      };
      
      setMessages([welcomeMessage]);
      
      return newSessionData;
    } catch (error) {
      console.error('Failed to initialize chat session:', error);
      toast({
        title: "Erro de Conexão",
        description: "Inicializando chat em modo local.",
        variant: "default",
      });
      
      // Fallback to local session
      const sourceId = `local_${Date.now()}`;
      const fallbackSession: SessionData = {
        contactId: 1,
        conversationId: 1,
        sourceId,
      };
      
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fallbackSession));
      setSessionData(fallbackSession);
      return fallbackSession;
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

  // Send message (local mode for now)
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !sessionData) return;

    try {
      // Add user message immediately
      const userMessage = {
        id: Date.now(),
        content: content.trim(),
        message_type: 'incoming' as const,
        created_at: new Date().toISOString(),
        conversation_id: sessionData.conversationId,
        sender: {
          id: 2,
          name: 'admin',
          type: 'user' as const
        },
        private: false
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Show typing indicator for bot response
      setIsTyping(true);
      
      // Simulate bot response after 1-2 seconds
      setTimeout(() => {
        const botResponses = [
          "Obrigado pela sua mensagem! Como posso ajudar você hoje?",
          "Interessante! Você gostaria de saber mais sobre nossos cursos?",
          "Estou aqui para ajudar com qualquer dúvida sobre a Academia Lend[IA]ria.",
          "Que ótima pergunta! Posso fornecer mais informações sobre esse tópico.",
          "Vou verificar isso para você. Em que mais posso ajudar?"
        ];
        
        const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
        
        const botMessage = {
          id: Date.now() + 1,
          content: randomResponse,
          message_type: 'outgoing' as const,
          created_at: new Date().toISOString(),
          conversation_id: sessionData.conversationId,
          sender: {
            id: 1,
            name: 'Assistente IA',
            type: 'agent' as const
          },
          private: false
        };
        
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }, 1000 + Math.random() * 1000);
      
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsTyping(false);
      toast({
        title: "Erro ao Enviar",
        description: "Não foi possível enviar a mensagem. Tente novamente.",
        variant: "destructive",
      });
    }
  }, [sessionData, toast]);

  // Message polling (disabled in local mode)
  useEffect(() => {
    if (!sessionData) return;
    
    // Skip all polling in local mode
    console.log('Running in local mode - no polling needed');
  }, [sessionData]);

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
