import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  GraduationCap, 
  Bot, 
  Send, 
  LogOut, 
  Phone, 
  Video, 
  MoreVertical,
  Paperclip,
  X,
  Code
} from 'lucide-react';
import { useChatwoot } from '@/hooks/use-chatwoot';
import { useIsMobile } from '@/hooks/use-mobile';
import { ChatwootMessage } from '@/types/chatwoot';

interface ChatWidgetProps {
  onClose?: () => void;
  onLogout?: () => void;
  onShowEmbedCode?: () => void;
  embedded?: boolean;
  initialSessionData?: {
    contactId: number;
    conversationId: number;
    sourceId: string;
  } | null;
}

export default function ChatWidget({ onClose, onLogout, onShowEmbedCode, embedded = false, initialSessionData = null }: ChatWidgetProps) {
  const [messageInput, setMessageInput] = useState('');
  const isMobile = useIsMobile();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const {
    messages,
    isLoading,
    sessionData,
    isTyping,
    initializeSession,
    sendMessage,
    clearSession,
    setSessionData
  } = useChatwoot();

  // Initialize session on mount or use provided session data
  useEffect(() => {
    if (initialSessionData) {
      setSessionData(initialSessionData);
    } else {
      initializeSession();
    }
  }, [initializeSession, initialSessionData, setSessionData]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!messageInput.trim()) return;
    
    await sendMessage(messageInput);
    setMessageInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleLogout = () => {
    clearSession();
    onLogout();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const MessageBubble = ({ message }: { message: ChatwootMessage }) => {
    const isUser = message.message_type === 'incoming';
    
    return (
      <div className={`flex items-start space-x-3 ${isUser ? 'justify-end' : ''}`}>
        {!isUser && (
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="h-4 w-4 text-black" />
          </div>
        )}
        <div className={`max-w-xs lg:max-w-md ${isUser ? 'text-right' : ''}`}>
          <div className={`p-3 rounded-lg ${
            isUser 
              ? 'bg-primary text-black rounded-tr-none' 
              : 'bg-card-dark rounded-tl-none text-white'
          }`}>
            <p className="text-sm">{message.content}</p>
          </div>
          <span className="text-xs text-text-secondary mt-1 block">
            {formatTime(message.created_at)}
          </span>
        </div>
        {isUser && (
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-black font-semibold text-sm">A</span>
          </div>
        )}
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
        <Bot className="h-4 w-4 text-black" />
      </div>
      <div className="bg-card-dark p-3 rounded-lg rounded-tl-none">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-text-secondary rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-bg-dark flex flex-col z-50">
        {/* Mobile Header */}
        <div className="bg-card-dark p-4 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-black" />
            </div>
            <div>
              <h2 className="font-semibold text-white">
                Academia Lend<span className="text-primary">[IA]</span>ria
              </h2>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-text-secondary">Online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {onShowEmbedCode && (
              <Button variant="ghost" size="icon" onClick={onShowEmbedCode} className="text-text-secondary hover:text-white">
                <Code className="h-5 w-5" />
              </Button>
            )}
            {onClose && (
              <Button variant="ghost" size="icon" onClick={onClose} className="text-text-secondary hover:text-white">
                <X className="h-5 w-5" />
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-text-secondary hover:text-white">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 bg-bg-dark">
          <div className="p-4 space-y-4">
            {/* Welcome Message */}
            <div className="flex justify-center">
              <div className="bg-card-dark px-4 py-2 rounded-full text-sm text-text-secondary">
                Conversa iniciada hoje
              </div>
            </div>

            {/* Welcome Bot Message */}
            {messages.length === 0 && !isLoading && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-black" />
                </div>
                <div className="max-w-xs">
                  <div className="bg-card-dark p-3 rounded-lg rounded-tl-none text-white">
                    <p className="text-sm">
                      Olá! 👋 Bem-vindo à Academia Lend[IA]ria! Sou seu assistente inteligente e estou aqui para ajudar.
                    </p>
                  </div>
                  <span className="text-xs text-text-secondary mt-1 block">
                    {formatTime(new Date().toISOString())}
                  </span>
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* Typing Indicator */}
            {isTyping && <TypingIndicator />}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="bg-card-dark border-t border-gray-700 p-4 safe-area-inset-bottom">
          <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
            <div className="flex-1 relative">
              <Textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Digite sua mensagem..."
                className="w-full bg-bg-dark border-gray-700 text-white placeholder-text-secondary resize-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[44px] max-h-[100px]"
                rows={1}
              />
            </div>
            <Button
              type="submit"
              disabled={!messageInput.trim()}
              className="bg-primary text-black hover:bg-yellow-500"
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="fixed inset-0 bg-bg-dark flex z-50">
      {/* Sidebar */}
      <div className="w-80 bg-card-dark border-r border-gray-700 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-yellow-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="font-bold text-white">
                Academia Lend<span className="text-primary">[IA]</span>ria
              </h2>
              <p className="text-xs text-text-secondary">Assistente Inteligente</p>
            </div>
          </div>
          
          {/* User Info */}
          <div className="flex items-center justify-between p-3 bg-bg-dark rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-black font-semibold text-sm">A</span>
              </div>
              <span className="text-sm font-medium text-white">admin</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-text-secondary hover:text-white">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-medium text-text-secondary mb-3">Conversas Ativas</h3>
            
            <div className="bg-primary/10 border-l-2 border-primary p-3 rounded-lg cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm text-white">Suporte Geral</span>
                <span className="text-xs text-text-secondary">Agora</span>
              </div>
              <p className="text-xs text-text-secondary line-clamp-2">Chat ativo</p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-500">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-card-dark p-4 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center">
              <Bot className="h-5 w-5 text-black" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Assistente IA</h3>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-text-secondary">
                  {isTyping ? 'Digitando...' : 'Online'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {onShowEmbedCode && (
              <Button variant="ghost" size="sm" onClick={onShowEmbedCode} className="text-text-secondary hover:text-white hover:bg-gray-700 flex items-center gap-1">
                <Code className="h-4 w-4" />
                <span>Incorporar</span>
              </Button>
            )}
            <Button variant="ghost" size="icon" className="text-text-secondary hover:text-white hover:bg-gray-700">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-text-secondary hover:text-white hover:bg-gray-700">
              <Video className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-text-secondary hover:text-white hover:bg-gray-700">
              <MoreVertical className="h-4 w-4" />
            </Button>
            {onClose && (
              <Button variant="ghost" size="icon" onClick={onClose} className="text-text-secondary hover:text-white">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 bg-bg-dark">
          <div className="p-4 space-y-4">
            {/* Welcome Message */}
            <div className="flex justify-center">
              <div className="bg-card-dark px-4 py-2 rounded-full text-sm text-text-secondary">
                Conversa iniciada hoje às {formatTime(new Date().toISOString())}
              </div>
            </div>

            {/* Welcome Bot Message */}
            {messages.length === 0 && !isLoading && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-black" />
                </div>
                <div className="max-w-xs lg:max-w-md">
                  <div className="bg-card-dark p-3 rounded-lg rounded-tl-none text-white">
                    <p className="text-sm">
                      Olá! 👋 Bem-vindo à Academia Lend[IA]ria! Sou seu assistente inteligente e estou aqui para ajudar com suas dúvidas sobre nossos cursos, metodologias e muito mais.
                    </p>
                  </div>
                  <span className="text-xs text-text-secondary mt-1 block">
                    {formatTime(new Date().toISOString())}
                  </span>
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* Typing Indicator */}
            {isTyping && <TypingIndicator />}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="bg-card-dark border-t border-gray-700 p-4">
          <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
            <Button variant="ghost" size="icon" className="text-text-secondary hover:text-primary">
              <Paperclip className="h-5 w-5" />
            </Button>
            <div className="flex-1 relative">
              <Textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Digite sua mensagem..."
                className="w-full bg-bg-dark border-gray-700 text-white placeholder-text-secondary resize-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[44px] max-h-[100px]"
                rows={1}
              />
            </div>
            <Button
              type="submit"
              disabled={!messageInput.trim()}
              className="bg-primary text-black hover:bg-yellow-500 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card-dark"
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="flex items-center justify-between mt-2 text-xs text-text-secondary">
            <span>Pressione Enter para enviar</span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Online</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
