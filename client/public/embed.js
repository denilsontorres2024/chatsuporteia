/**
 * Academia Lendaria Chat Embed Script
 * Este script permite incorporar o chat da Academia Lendaria em qualquer site
 */

(function() {
  // Namespace global para evitar conflitos
  window.AcademiaLendariaChat = {
    init: function(config) {
      console.log('Inicializando chat com configuração:', config);
      
      if (!config || !config.elementId || !config.conversationId || !config.sourceId) {
        console.error('AcademiaLendariaChat: Configuração inválida. Necessário: elementId, conversationId e sourceId');
        return;
      }

      const container = document.getElementById(config.elementId);
      if (!container) {
        console.error('AcademiaLendariaChat: Elemento com ID ' + config.elementId + ' não encontrado');
        return;
      }

      // Configurações padrão
      const settings = {
        width: config.width || '400px',
        height: config.height || '600px',
        position: config.position || 'fixed',
        bottom: config.bottom || '20px',
        right: config.right || '20px',
        zIndex: config.zIndex || '9999',
        borderRadius: config.borderRadius || '8px',
        boxShadow: config.boxShadow || '0 5px 40px rgba(0, 0, 0, 0.16)',
        ...config
      };

      // Criar iframe
      const iframe = document.createElement('iframe');
      const embedUrl = `${window.location.origin}/embed?id=${settings.conversationId}&source=${settings.sourceId}`;
      console.log('URL de incorporação:', embedUrl);
      iframe.src = embedUrl;
      iframe.width = settings.width;
      iframe.height = settings.height;
      iframe.frameBorder = '0';
      iframe.allow = 'microphone';
      iframe.style.borderRadius = settings.borderRadius;
      iframe.style.boxShadow = settings.boxShadow;

      // Se for flutuante, aplicar estilos adicionais
      if (settings.floating !== false) {
        iframe.style.position = settings.position;
        iframe.style.bottom = settings.bottom;
        iframe.style.right = settings.right;
        iframe.style.zIndex = settings.zIndex;
      }

      // Limpar e adicionar iframe ao container
      container.innerHTML = '';
      container.appendChild(iframe);

      return {
        iframe: iframe,
        container: container
      };
    }
  };
})();