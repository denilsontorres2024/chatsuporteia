import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { chatwootService } from '@/services/chatwoot.service';
import ChatWidget from '@/components/ChatWidget';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

export default function EmbedPage() {
  const [location] = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<{
    contactId: number;
    conversationId: number;
    sourceId: string;
  } | null>(null);

  useEffect(() => {
    const loadEmbeddedChat = async () => {
      try {
        setIsLoading(true);
        
        // Extrair parâmetros da URL
        const params = new URLSearchParams(window.location.search);
        const conversationId = params.get('id');
        const sourceId = params.get('source');
        
        console.log('Parâmetros de incorporação:', { conversationId, sourceId, search: window.location.search });
        
        if (!conversationId || !sourceId) {
          throw new Error('Parâmetros de incorporação inválidos');
        }
        
        // Carregar a conversa existente
        console.log('Tentando carregar conversa:', conversationId);
        try {
          const conversation = await chatwootService.getConversation(Number(conversationId));
          console.log('Conversa carregada com sucesso:', conversation);
          
          // Verificar se a conversa tem os dados necessários
          if (!conversation || !conversation.contact || !conversation.contact.id) {
            throw new Error('Dados da conversa incompletos');
          }
          
          // Configurar os dados da sessão
          setSessionData({
            contactId: conversation.contact.id,
            conversationId: Number(conversationId),
            sourceId: sourceId
          });
          
          // Salvar na localStorage para persistência
          localStorage.setItem('chatwoot_session', JSON.stringify({
            contactId: conversation.contact.id,
            conversationId: Number(conversationId),
            sourceId: sourceId
          }));
        } catch (convError) {
          console.error('Erro ao carregar dados da conversa:', convError);
          throw new Error(`Erro ao carregar dados da conversa: ${convError.message}`);
        }
        
      } catch (err) {
        console.error('Erro ao carregar chat incorporado:', err);
        setError('Não foi possível carregar o chat. Verifique os parâmetros de incorporação.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadEmbeddedChat();
  }, [location]);

  if (isLoading) {
    return (
      <div className="h-screen bg-bg-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-bg-dark flex items-center justify-center">
        <div className="text-center text-white p-4">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2">Erro</h2>
          <p className="text-text-secondary">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="h-screen overflow-hidden">
          <ChatWidget 
            embedded={true}
            initialSessionData={sessionData}
          />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}