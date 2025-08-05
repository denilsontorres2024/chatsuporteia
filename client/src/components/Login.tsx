import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GraduationCap, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Lendario2025');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (username === 'admin' && password === 'Lendario2025') {
      setIsLoading(true);
      // Simulate brief loading for better UX
      setTimeout(() => {
        setIsLoading(false);
        onLogin();
      }, 500);
    } else {
      toast({
        title: "Credenciais Inválidas",
        description: "Usuário ou senha incorretos. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark">
      <div className="w-full max-w-md p-8 mx-4">
        {/* Logo and Branding */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary to-yellow-600 rounded-2xl flex items-center justify-center">
            <GraduationCap className="text-2xl text-black" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Academia Lend<span className="text-primary">[IA]</span>ria
          </h1>
          <p className="text-text-secondary">Acesse sua conta para continuar</p>
        </div>

        {/* Login Form */}
        <Card className="bg-card-dark border-gray-700">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-2">
                  Usuário
                </Label>
                <Input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-bg-dark border-gray-700 text-white placeholder-text-secondary focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Digite seu usuário"
                  required
                />
              </div>

              <div>
                <Label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-2">
                  Senha
                </Label>
                <Input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-bg-dark border-gray-700 text-white placeholder-text-secondary focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Digite sua senha"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-black font-semibold hover:bg-yellow-500 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card-dark"
              >
                <LogIn className="mr-2 h-4 w-4" />
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-text-secondary text-sm">
                Precisa de ajuda?{' '}
                <a href="#" className="text-primary hover:text-yellow-500 transition-colors">
                  Entre em contato
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
