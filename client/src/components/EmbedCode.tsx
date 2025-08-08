import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Code, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EmbedCodeProps {
  onBack: () => void;
  sessionData?: {
    contactId: number;
    conversationId: number;
    sourceId: string;
  } | null;
}

export default function EmbedCode({ onBack, sessionData }: EmbedCodeProps) {
  const [copied, setCopied] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');
  const [iframeCode, setIframeCode] = useState('');
  const [scriptCode, setScriptCode] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    // Gerar URL de incorporação baseada no ID da conversa atual
    if (sessionData) {
      const baseUrl = window.location.origin;
      const url = `${baseUrl}/embed?id=${sessionData.conversationId}&source=${sessionData.sourceId}`;
      setEmbedUrl(url);

      // Gerar código iframe
      const iframe = `<iframe src="${url}" width="400" height="600" frameborder="0"></iframe>`;
      setIframeCode(iframe);

      // Gerar código de script
      const script = `<script>
  (function(d, w) {
    var container = d.createElement('div');
    container.id = 'lendario-chat-container';
    d.body.appendChild(container);
    
    var iframe = d.createElement('iframe');
    iframe.src = '${url}';
    iframe.width = '400';
    iframe.height = '600';
    iframe.frameBorder = '0';
    iframe.style.position = 'fixed';
    iframe.style.bottom = '20px';
    iframe.style.right = '20px';
    iframe.style.zIndex = '9999';
    iframe.style.boxShadow = '0 5px 40px rgba(0, 0, 0, 0.16)';
    iframe.style.borderRadius = '8px';
    
    container.appendChild(iframe);
  })(document, window);
</script>`;
      setScriptCode(script);
    }
  }, [sessionData]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      toast({
        title: "Código copiado!",
        description: "O código de incorporação foi copiado para a área de transferência.",
      });
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error('Erro ao copiar: ', err);
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o código. Tente novamente.",
        variant: "destructive",
      });
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark">
      <div className="w-full max-w-3xl p-8 mx-4">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onBack}
            className="mr-4 text-text-secondary hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">
            Código de Incorporação
          </h1>
        </div>

        {/* Main Content */}
        <Card className="bg-card-dark border-gray-700">
          <CardContent className="pt-6">
            {!sessionData ? (
              <div className="text-center py-8">
                <p className="text-text-secondary">Você precisa iniciar uma conversa primeiro para obter o código de incorporação.</p>
                <Button onClick={onBack} className="mt-4">
                  Voltar para o Chat
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <Label htmlFor="embed-url" className="block text-sm font-medium text-text-secondary mb-2">
                    URL de Incorporação
                  </Label>
                  <div className="flex">
                    <Input
                      id="embed-url"
                      value={embedUrl}
                      readOnly
                      className="flex-1 bg-bg-dark border-gray-700 text-white"
                    />
                    <Button
                      onClick={() => copyToClipboard(embedUrl)}
                      className="ml-2 bg-primary text-black"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar
                    </Button>
                  </div>
                </div>

                <Tabs defaultValue="iframe" className="mt-6">
                  <TabsList className="bg-bg-dark border-gray-700 mb-4">
                    <TabsTrigger value="iframe" className="data-[state=active]:bg-primary data-[state=active]:text-black">
                      Código iFrame
                    </TabsTrigger>
                    <TabsTrigger value="script" className="data-[state=active]:bg-primary data-[state=active]:text-black">
                      Código Script
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="iframe" className="mt-0">
                    <div className="relative">
                      <div className="bg-bg-dark border border-gray-700 rounded-md p-4 overflow-x-auto">
                        <pre className="text-text-secondary text-sm whitespace-pre-wrap">{iframeCode}</pre>
                      </div>
                      <Button
                        onClick={() => copyToClipboard(iframeCode)}
                        className="mt-4 bg-primary text-black"
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar Código iFrame
                      </Button>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="script" className="mt-0">
                    <div className="relative">
                      <div className="bg-bg-dark border border-gray-700 rounded-md p-4 overflow-x-auto">
                        <pre className="text-text-secondary text-sm whitespace-pre-wrap">{scriptCode}</pre>
                      </div>
                      <Button
                        onClick={() => copyToClipboard(scriptCode)}
                        className="mt-4 bg-primary text-black"
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar Código Script
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}