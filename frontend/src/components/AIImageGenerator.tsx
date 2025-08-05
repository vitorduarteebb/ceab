import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

interface AIImageGeneratorProps {
  onImageGenerated?: (imageUrl: string, prompt: string) => void;
}

export const AIImageGenerator: React.FC<AIImageGeneratorProps> = ({ onImageGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageStyle, setImageStyle] = useState('realistic');
  const [imageSize, setImageSize] = useState('1024x1024');

  const imageStyles = [
    { value: 'realistic', label: 'Realista' },
    { value: 'cartoon', label: 'Cartoon' },
    { value: 'artistic', label: 'Artístico' },
    { value: 'minimalist', label: 'Minimalista' },
    { value: 'vintage', label: 'Vintage' },
    { value: 'modern', label: 'Moderno' }
  ];

  const imageSizes = [
    { value: '1024x1024', label: 'Quadrado (1024x1024)' },
    { value: '1024x1792', label: 'Retrato (1024x1792)' },
    { value: '1792x1024', label: 'Paisagem (1792x1024)' }
  ];

  const generateImage = async () => {
    if (!prompt.trim()) {
      toast.error('Digite uma descrição para a imagem');
      return;
    }

    try {
      setIsGenerating(true);
      
      // Simular chamada para API de IA (DALL-E)
      const fullPrompt = `${prompt}, estilo ${imageStyle}, alta qualidade, detalhado`;
      
      // Simular delay de geração
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Simular URL de imagem gerada
      const mockImageUrl = `https://picsum.photos/1024/1024?random=${Date.now()}`;
      
      setGeneratedImage(mockImageUrl);
      toast.success('Imagem gerada com sucesso!');
      
      onImageGenerated?.(mockImageUrl, fullPrompt);
    } catch (error) {
      console.error('Erro ao gerar imagem:', error);
      toast.error('Erro ao gerar imagem. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `ai-generated-image-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Imagem baixada com sucesso!');
  };

  const useImageForPost = () => {
    if (!generatedImage) return;
    
    // Aqui você pode implementar a lógica para usar a imagem em um post
    toast.success('Imagem selecionada para o post!');
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '0.75rem',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem'
        }}>
          🎨 Gerador de Imagens com IA
        </h3>
        <p style={{ color: '#6b7280' }}>
          Crie imagens incríveis usando inteligência artificial
        </p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="prompt" style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Descrição da Imagem
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Descreva a imagem que você quer criar... (ex: um gato fofo sentado em um jardim colorido)"
            style={{
              width: '100%',
              minHeight: '100px',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              resize: 'vertical'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label htmlFor="style" style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Estilo
            </label>
            <select
              id="style"
              value={imageStyle}
              onChange={(e) => setImageStyle(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                backgroundColor: 'white'
              }}
            >
              {imageStyles.map(style => (
                <option key={style.value} value={style.value}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="size" style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Tamanho
            </label>
            <select
              id="size"
              value={imageSize}
              onChange={(e) => setImageSize(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                backgroundColor: 'white'
              }}
            >
              {imageSizes.map(size => (
                <option key={size.value} value={size.value}>
                  {size.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={generateImage}
          disabled={isGenerating || !prompt.trim()}
          style={{
            width: '100%',
            padding: '0.875rem 1rem',
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '0.75rem',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: isGenerating || !prompt.trim() ? 'not-allowed' : 'pointer',
            opacity: isGenerating || !prompt.trim() ? 0.5 : 1,
            boxShadow: '0 4px 14px 0 rgba(14, 165, 233, 0.4)',
            transition: 'all 0.2s ease-in-out'
          }}
          onMouseEnter={(e) => {
            if (!isGenerating && prompt.trim()) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(14, 165, 233, 0.5)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isGenerating && prompt.trim()) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(14, 165, 233, 0.4)';
            }
          }}
        >
          {isGenerating ? '🔄 Gerando Imagem...' : '🚀 Gerar Imagem'}
        </button>
      </div>

      {generatedImage && (
        <div style={{ marginTop: '2rem' }}>
          <h4 style={{
            fontSize: '1.125rem',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '1rem'
          }}>
            Imagem Gerada
          </h4>
          
          <div style={{
            border: '2px solid #e5e7eb',
            borderRadius: '0.5rem',
            padding: '1rem',
            marginBottom: '1rem'
          }}>
            <img
              src={generatedImage}
              alt="Imagem gerada por IA"
              style={{
                width: '100%',
                maxWidth: '500px',
                height: 'auto',
                borderRadius: '0.5rem',
                display: 'block',
                margin: '0 auto'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={downloadImage}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 14px 0 rgba(14, 165, 233, 0.4)',
                transition: 'all 0.2s ease-in-out'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(14, 165, 233, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(14, 165, 233, 0.4)';
              }}
            >
              📥 Baixar Imagem
            </button>
            
            <button
              onClick={useImageForPost}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #f2741f 0%, #e35a14 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 14px 0 rgba(242, 116, 31, 0.4)',
                transition: 'all 0.2s ease-in-out'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(242, 116, 31, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(242, 116, 31, 0.4)';
              }}
            >
              📝 Usar no Post
            </button>
          </div>
        </div>
      )}

      <div style={{
        marginTop: '2rem',
        padding: '1rem',
        backgroundColor: '#f3f4f6',
        borderRadius: '0.5rem'
      }}>
        <h4 style={{
          fontSize: '1rem',
          fontWeight: '600',
          color: '#111827',
          marginBottom: '0.5rem'
        }}>
          💡 Dicas para Melhores Resultados:
        </h4>
        <ul style={{
          fontSize: '0.875rem',
          color: '#6b7280',
          paddingLeft: '1.5rem'
        }}>
          <li>Seja específico na descrição</li>
          <li>Mencione cores, estilos e atmosfera</li>
          <li>Use adjetivos descritivos</li>
          <li>Especifique o contexto e ambiente</li>
        </ul>
      </div>
    </div>
  );
}; 