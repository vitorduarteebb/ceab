import React, { useState } from 'react';
import { marketingService } from '../services/marketingService';
import { 
  Sparkles, 
  Copy, 
  RefreshCw, 
  CheckCircle,
  MessageSquare,
  FileText,
  Mail,
  Megaphone,
  User
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface AITextGeneratorProps {
  onTextGenerated?: (text: string) => void;
}

export const AITextGenerator: React.FC<AITextGeneratorProps> = ({ onTextGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [contentType, setContentType] = useState('post');
  const [tone, setTone] = useState('profissional');
  const [length, setLength] = useState('médio');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState<{ text: string; suggestions: string[] } | null>(null);
  const [copied, setCopied] = useState(false);

  const contentTypes = [
    { value: 'post', label: 'Post para Redes Sociais', icon: <MessageSquare className="h-4 w-4" /> },
    { value: 'caption', label: 'Legenda para Imagem', icon: <FileText className="h-4 w-4" /> },
    { value: 'article', label: 'Artigo de Blog', icon: <FileText className="h-4 w-4" /> },
    { value: 'email', label: 'Email Marketing', icon: <Mail className="h-4 w-4" /> },
    { value: 'ad', label: 'Anúncio Publicitário', icon: <Megaphone className="h-4 w-4" /> },
    { value: 'bio', label: 'Biografia de Perfil', icon: <User className="h-4 w-4" /> }
  ];

  const tones = [
    { value: 'profissional', label: 'Profissional' },
    { value: 'casual', label: 'Casual' },
    { value: 'motivacional', label: 'Motivacional' },
    { value: 'humorístico', label: 'Humorístico' },
    { value: 'urgente', label: 'Urgente' }
  ];

  const lengths = [
    { value: 'curto', label: 'Curto (50-100 chars)' },
    { value: 'médio', label: 'Médio (100-200 chars)' },
    { value: 'longo', label: 'Longo (200-500 chars)' }
  ];

  const generateText = async () => {
    if (!prompt.trim()) {
      toast.error('Digite um prompt para gerar o texto');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await marketingService.generateTextContent(prompt, contentType, tone, length);
      setGeneratedText(result);
      toast.success('Texto gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar texto com IA');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Texto copiado para a área de transferência!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erro ao copiar texto');
    }
  };

  const handleUseText = (text: string) => {
    if (onTextGenerated) {
      onTextGenerated(text);
      toast.success('Texto aplicado ao formulário!');
    }
  };

  const regenerateText = () => {
    setGeneratedText(null);
    generateText();
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '0.75rem',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Sparkles className="h-6 w-6" style={{ color: '#f2741f' }} />
          Gerador de Texto com IA
        </h2>
        <p style={{ color: '#6b7280' }}>
          Crie textos profissionais e envolventes com o poder da IA
        </p>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="prompt" style={{
          display: 'block',
          fontSize: '0.875rem',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '0.5rem'
        }}>
          Descreva o que você quer criar
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            resize: 'vertical'
          }}
          placeholder="Ex: Crie um post sobre os benefícios do marketing digital para pequenas empresas..."
        />
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Tipo de Conteúdo
          </label>
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
          >
            {contentTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Tom
          </label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
          >
            {tones.map((toneOption) => (
              <option key={toneOption.value} value={toneOption.value}>
                {toneOption.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Tamanho
          </label>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
          >
            {lengths.map((lengthOption) => (
              <option key={lengthOption.value} value={lengthOption.value}>
                {lengthOption.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={generateText}
          disabled={isGenerating || !prompt.trim()}
          style={{
            padding: '0.875rem 1.5rem',
            background: 'linear-gradient(135deg, #f2741f 0%, #e35a14 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            fontWeight: '600',
            cursor: isGenerating || !prompt.trim() ? 'not-allowed' : 'pointer',
            opacity: isGenerating || !prompt.trim() ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px 0 rgba(242, 116, 31, 0.4)',
            transition: 'all 0.2s ease-in-out'
          }}
          onMouseEnter={(e) => {
            if (!isGenerating && prompt.trim()) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(242, 116, 31, 0.5)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isGenerating && prompt.trim()) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(242, 116, 31, 0.4)';
            }
          }}
        >
          {isGenerating ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Gerar Texto com IA
            </>
          )}
        </button>
      </div>

      {generatedText && (
        <div style={{
          backgroundColor: '#f9fafb',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem'
          }}>
            <h3 style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#111827'
            }}>
              Texto Gerado
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => copyToClipboard(generatedText.text)}
                style={{
                  padding: '0.5rem',
                  backgroundColor: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.75rem',
                  color: '#6b7280'
                }}
              >
                {copied ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
              <button
                onClick={() => handleUseText(generatedText.text)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#0ea5e9',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: '500'
                }}
              >
                Usar Texto
              </button>
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '1rem',
            borderRadius: '0.5rem',
            border: '1px solid #e5e7eb',
            marginBottom: '1rem'
          }}>
            <p style={{
              fontSize: '1rem',
              lineHeight: '1.6',
              color: '#111827',
              whiteSpace: 'pre-wrap'
            }}>
              {generatedText.text}
            </p>
          </div>

          {generatedText.suggestions.length > 0 && (
            <div>
              <h4 style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Sugestões Alternativas:
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {generatedText.suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: 'white',
                      padding: '0.75rem',
                      borderRadius: '0.375rem',
                      border: '1px solid #e5e7eb',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#6b7280',
                      margin: 0
                    }}>
                      {suggestion}
                    </p>
                    <button
                      onClick={() => handleUseText(suggestion)}
                      style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        color: '#6b7280'
                      }}
                    >
                      Usar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <button
              onClick={regenerateText}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#f3f4f6',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                color: '#6b7280',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                margin: '0 auto'
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Gerar Nova Versão
            </button>
          </div>
        </div>
      )}
    </div>
  );
}; 