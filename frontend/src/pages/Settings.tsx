import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { 
  Settings as SettingsIcon, 
  Key, 
  Eye, 
  EyeOff, 
  TestTube, 
  Save, 
  RefreshCw,
  Shield,
  Globe
} from 'lucide-react';
import { settingsService, SystemSetting } from '../services/settingsService';
import { oauthService, SocialConnection } from '../services/oauthService';

interface SettingsFormData {
  openaiApiKey: string;
  facebookAppId: string;
  facebookAppSecret: string;
  instagramBusinessAccountId: string;
  instagramAccessToken: string;
}

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [socialConnections, setSocialConnections] = useState<SocialConnection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTestingOpenAI, setIsTestingOpenAI] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<SettingsFormData>();

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      const settingsData = await settingsService.getSettings();
      setSettings(settingsData);

      // Preencher formulário com valores existentes
      settingsData.forEach(setting => {
        switch (setting.key) {
          case 'openai_api_key':
            setValue('openaiApiKey', setting.value);
            break;
          case 'facebook_app_id':
            setValue('facebookAppId', setting.value);
            break;
          case 'facebook_app_secret':
            setValue('facebookAppSecret', setting.value);
            break;
          case 'instagram_business_account_id':
            setValue('instagramBusinessAccountId', setting.value);
            break;
          case 'instagram_access_token':
            setValue('instagramAccessToken', setting.value);
            break;
        }
      });
    } catch (error) {
      toast.error('Erro ao carregar configurações');
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar configurações existentes
  useEffect(() => {
    loadSettings();
    loadSocialConnections();
  }, []);

  const onSubmit = async (data: SettingsFormData) => {
    try {
      setIsSaving(true);

      // Salvar configurações
      const settingsToSave = [
        { key: 'openai_api_key', value: data.openaiApiKey, description: 'API Key do OpenAI para geração de conteúdo com IA', isEncrypted: true },
        { key: 'facebook_app_id', value: data.facebookAppId, description: 'Facebook App ID para integração com redes sociais', isEncrypted: false },
        { key: 'facebook_app_secret', value: data.facebookAppSecret, description: 'Facebook App Secret para integração com redes sociais', isEncrypted: true },
        { key: 'instagram_business_account_id', value: data.instagramBusinessAccountId, description: 'Instagram Business Account ID', isEncrypted: false },
        { key: 'instagram_access_token', value: data.instagramAccessToken, description: 'Instagram Access Token', isEncrypted: true }
      ];

      for (const setting of settingsToSave) {
        if (setting.value.trim()) {
          await settingsService.updateSetting(setting);
        }
      }

      toast.success('Configurações salvas com sucesso!');
      await loadSettings(); // Recarregar configurações
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
    }
  };

  const loadSocialConnections = async () => {
    try {
      const connections = await oauthService.getSocialConnections();
      setSocialConnections(connections);
    } catch (error) {
      console.error('Erro ao carregar conexões sociais:', error);
    }
  };

  const handleSocialAuth = async (platform: string) => {
    try {
      setIsConnecting(platform);
      console.log(`🚀 Iniciando autenticação ${platform}...`);
      
      let authUrl: string;
      if (platform === 'facebook') {
        authUrl = await oauthService.initiateFacebookAuth();
        console.log('🔗 URL do Facebook:', authUrl);
      } else if (platform === 'instagram') {
        authUrl = await oauthService.initiateInstagramAuth();
        console.log('📷 URL do Instagram:', authUrl);
      } else {
        throw new Error('Plataforma não suportada');
      }

      // Abrir popup para autenticação
      console.log('🌐 Abrindo popup para:', authUrl);
      const popup = window.open(
        authUrl,
        `${platform}_auth`,
        'width=600,height=600,scrollbars=yes,resizable=yes,location=yes,status=yes,menubar=no,toolbar=no'
      );

      if (popup) {
        console.log('✅ Popup aberto com sucesso');
        toast.success(`Popup do ${platform} aberto! Complete o login na nova janela.`);
        
        // Verificar se o popup foi fechado
        const checkClosed = setInterval(async () => {
          if (popup.closed) {
            console.log('🔄 Popup foi fechado');
            clearInterval(checkClosed);
            setIsConnecting(null);
            await loadSocialConnections(); // Recarregar status
            toast.success(`Login do ${platform} concluído!`);
          }
        }, 1000);
      } else {
        console.log('❌ Popup foi bloqueado pelo navegador');
        toast.error('Popup foi bloqueado pelo navegador. Permita popups para este site.');
        setIsConnecting(null);
      }

    } catch (error) {
      console.error('❌ Erro ao conectar:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      toast.error(`Erro ao conectar com ${platform}: ${errorMessage}`);
      setIsConnecting(null);
    }
  };

  const handleDisconnect = async (platform: string) => {
    try {
      await oauthService.disconnectSocialAccount(platform);
      toast.success(`Conta do ${platform} desconectada com sucesso!`);
      await loadSocialConnections();
    } catch (error) {
      toast.error(`Erro ao desconectar conta do ${platform}`);
    }
  };

  const testOpenAIConfig = async () => {
    const apiKey = watch('openaiApiKey');
    if (!apiKey.trim()) {
      toast.error('Digite uma API Key do OpenAI primeiro');
      return;
    }

    try {
      setIsTestingOpenAI(true);
      const result = await settingsService.testOpenAIConfig(apiKey);
      
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Erro ao testar configuração da OpenAI');
    } finally {
      setIsTestingOpenAI(false);
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-primary-600" />
            Configurações do Sistema
          </h1>
          <p className="text-gray-600 mt-2">
            Configure as APIs e integrações do sistema
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Seção: Inteligência Artificial */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Key className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Inteligência Artificial</h2>
                <p className="text-gray-600">Configure a API do OpenAI para geração de conteúdo</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OpenAI API Key
                </label>
                <div className="relative">
                  <input
                    type={showSecrets ? 'text' : 'password'}
                    {...register('openaiApiKey', { required: 'API Key é obrigatória' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="sk-..."
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecrets(!showSecrets)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showSecrets ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.openaiApiKey && (
                  <p className="text-red-500 text-sm mt-1">{errors.openaiApiKey.message}</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={testOpenAIConfig}
                  disabled={isTestingOpenAI}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isTestingOpenAI ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  {isTestingOpenAI ? 'Testando...' : 'Testar Conexão'}
                </button>
              </div>
            </div>
          </div>

                     {/* Seção: Redes Sociais */}
           <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
             <div className="flex items-center gap-3 mb-6">
               <div className="p-2 bg-green-100 rounded-lg">
                 <Globe className="h-6 w-6 text-green-600" />
               </div>
               <div>
                 <h2 className="text-xl font-semibold text-gray-900">Redes Sociais</h2>
                 <p className="text-gray-600">Conecte suas contas do Facebook e Instagram</p>
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Facebook */}
               <div className="space-y-4">
                 <h3 className="text-lg font-medium text-gray-900">Facebook</h3>
                 
                 {(() => {
                   const facebookConnection = socialConnections.find(c => c.platform === 'facebook');
                   const isConnected = facebookConnection?.isConnected || false;
                   
                   return (
                     <div className="bg-gray-50 p-4 rounded-lg">
                       <div className="flex items-center justify-between mb-3">
                         <span className="text-sm font-medium text-gray-700">Status da Conexão</span>
                         <span className={`px-2 py-1 text-xs rounded-full ${
                           isConnected 
                             ? 'bg-green-100 text-green-800' 
                             : 'bg-red-100 text-red-800'
                         }`}>
                           {isConnected ? 'Conectado' : 'Não Conectado'}
                         </span>
                       </div>
                       
                       <p className="text-sm text-gray-600 mb-4">
                         Conecte sua conta do Facebook para publicar posts automaticamente
                       </p>
                       
                       {isConnected ? (
                         <div className="space-y-2">
                           <button
                             type="button"
                             onClick={() => handleDisconnect('facebook')}
                             className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                           >
                             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                             </svg>
                             Desconectar Facebook
                           </button>
                         </div>
                       ) : (
                         <button
                           type="button"
                           onClick={() => handleSocialAuth('facebook')}
                           disabled={isConnecting === 'facebook'}
                           className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                         >
                           {isConnecting === 'facebook' ? (
                             <RefreshCw className="w-5 h-5 animate-spin" />
                           ) : (
                             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                             </svg>
                           )}
                           {isConnecting === 'facebook' ? 'Conectando...' : 'Conectar com Facebook'}
                         </button>
                       )}
                     </div>
                   );
                 })()}
               </div>

               {/* Instagram */}
               <div className="space-y-4">
                 <h3 className="text-lg font-medium text-gray-900">Instagram</h3>
                 
                 {(() => {
                   const instagramConnection = socialConnections.find(c => c.platform === 'instagram');
                   const isConnected = instagramConnection?.isConnected || false;
                   
                   return (
                     <div className="bg-gray-50 p-4 rounded-lg">
                       <div className="flex items-center justify-between mb-3">
                         <span className="text-sm font-medium text-gray-700">Status da Conexão</span>
                         <span className={`px-2 py-1 text-xs rounded-full ${
                           isConnected 
                             ? 'bg-green-100 text-green-800' 
                             : 'bg-red-100 text-red-800'
                         }`}>
                           {isConnected ? 'Conectado' : 'Não Conectado'}
                         </span>
                       </div>
                       
                       <p className="text-sm text-gray-600 mb-4">
                         Conecte sua conta do Instagram para publicar posts automaticamente
                       </p>
                       
                       {isConnected ? (
                         <div className="space-y-2">
                           <button
                             type="button"
                             onClick={() => handleDisconnect('instagram')}
                             className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                           >
                             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                             </svg>
                             Desconectar Instagram
                           </button>
                         </div>
                       ) : (
                         <button
                           type="button"
                           onClick={() => handleSocialAuth('instagram')}
                           disabled={isConnecting === 'instagram'}
                           className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors disabled:opacity-50"
                         >
                           {isConnecting === 'instagram' ? (
                             <RefreshCw className="w-5 h-5 animate-spin" />
                           ) : (
                             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                             </svg>
                           )}
                           {isConnecting === 'instagram' ? 'Conectando...' : 'Conectar com Instagram'}
                         </button>
                       )}
                     </div>
                   );
                 })()}
               </div>
             </div>

             {/* Informações sobre OAuth */}
             <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
               <div className="flex items-start gap-3">
                 <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                 <div>
                   <h3 className="text-sm font-medium text-blue-900">Autenticação Segura</h3>
                   <p className="text-sm text-blue-700 mt-1">
                     A conexão é feita diretamente com as redes sociais usando OAuth 2.0. 
                     Suas credenciais nunca são armazenadas no sistema, apenas tokens de acesso temporários.
                   </p>
                 </div>
               </div>
             </div>
           </div>

          {/* Botões de ação */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={loadSettings}
              disabled={isLoading}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                'Recarregar'
              )}
            </button>
            
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              {isSaving ? 'Salvando...' : 'Salvar Configurações'}
            </button>
          </div>
        </form>

        {/* Informações de segurança */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">Segurança</h3>
              <p className="text-sm text-blue-700 mt-1">
                As chaves de API sensíveis são criptografadas antes de serem armazenadas no banco de dados. 
                Apenas usuários administradores podem acessar e modificar essas configurações.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 