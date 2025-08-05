import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/components/Login";
import ChatWidget from "@/components/ChatWidget";
import FloatingChatButton from "@/components/FloatingChatButton";

type AppState = 'login' | 'chat' | 'minimized';

function App() {
  const [appState, setAppState] = useState<AppState>('login');

  const handleLogin = () => {
    setAppState('chat');
  };

  const handleLogout = () => {
    setAppState('login');
  };

  const handleMinimize = () => {
    setAppState('minimized');
  };

  const handleOpenChat = () => {
    setAppState('chat');
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="h-screen overflow-hidden">
          {appState === 'login' && (
            <Login onLogin={handleLogin} />
          )}
          
          {appState === 'chat' && (
            <ChatWidget 
              onClose={handleMinimize}
              onLogout={handleLogout}
            />
          )}
          
          {appState === 'minimized' && (
            <>
              <div className="h-full bg-bg-dark flex items-center justify-center">
                <div className="text-center text-white">
                  <h1 className="text-3xl font-bold mb-2">
                    Academia Lend<span className="text-primary">[IA]</span>ria
                  </h1>
                  <p className="text-text-secondary">Chat minimizado</p>
                </div>
              </div>
              <FloatingChatButton onClick={handleOpenChat} />
            </>
          )}
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
