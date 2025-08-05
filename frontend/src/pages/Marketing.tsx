import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { marketingService } from '../services/marketingService';
import { SocialMediaPost, PostStatus, SocialPlatform, AIGeneratedContent } from '../types';
import { AIImageGenerator } from '../components/AIImageGenerator';
import { AITextGenerator } from '../components/AITextGenerator';
import { 
  Plus, 
  Instagram, 
  Facebook, 
  Twitter, 
  Calendar, 
  Image, 
  Sparkles,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Palette,
  MessageSquare
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PostFormData {
  title: string;
  description: string;
  platforms: SocialPlatform[];
  scheduledDate?: string;
}

type TabType = 'posts' | 'create' | 'ai-images' | 'ai-text' | 'scheduled';

export const Marketing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [posts, setPosts] = useState<SocialMediaPost[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiContent, setAiContent] = useState<AIGeneratedContent | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PostFormData>();

  const watchedDescription = watch('description');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const postsData = await marketingService.getPosts();
      setPosts(postsData);
    } catch (error) {
      toast.error('Erro ao carregar posts');
    }
  };

  const generateAIContent = async () => {
    const description = watch('description');
    if (!description.trim()) {
      toast.error('Digite uma descrição para gerar conteúdo com IA');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const content = await marketingService.generateAIContent(description);
      setAiContent(content);
      setValue('title', content.caption.split(' ').slice(0, 5).join(' '));
      toast.success('Conteúdo gerado com sucesso!');
    } catch (error) {
      toast.error('Erro ao gerar conteúdo com IA');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const onSubmit = async (data: PostFormData) => {
    setIsLoading(true);
    try {
      let imageUrl = '';
      
      if (selectedImage) {
        const uploadResult = await marketingService.uploadImage(selectedImage);
        imageUrl = uploadResult.imageUrl;
      } else if (aiContent?.imageUrl) {
        imageUrl = aiContent.imageUrl;
      }

      const postData = {
        ...data,
        imageUrl,
        hashtags: aiContent?.hashtags || [],
        status: PostStatus.DRAFT,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : undefined
      };

      await marketingService.createPost(postData);
      toast.success('Post criado com sucesso!');
      reset();
      setSelectedImage(null);
      setAiContent(null);
      setShowCreateForm(false);
      loadPosts();
    } catch (error) {
      toast.error('Erro ao criar post');
    } finally {
      setIsLoading(false);
    }
  };

  const publishPost = async (postId: string, platforms: SocialPlatform[]) => {
    try {
      await marketingService.publishPost(postId, platforms);
      toast.success('Post publicado com sucesso!');
      loadPosts();
    } catch (error) {
      toast.error('Erro ao publicar post');
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await marketingService.deletePost(postId);
      toast.success('Post deletado com sucesso!');
      loadPosts();
    } catch (error) {
      toast.error('Erro ao deletar post');
    }
  };

  const getStatusIcon = (status: PostStatus) => {
    switch (status) {
      case PostStatus.PUBLISHED:
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case PostStatus.SCHEDULED:
        return <Clock className="h-4 w-4 text-blue-500" />;
      case PostStatus.FAILED:
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: PostStatus) => {
    switch (status) {
      case PostStatus.PUBLISHED:
        return 'Publicado';
      case PostStatus.SCHEDULED:
        return 'Agendado';
      case PostStatus.FAILED:
        return 'Falhou';
      default:
        return 'Rascunho';
    }
  };

  const getPlatformIcon = (platform: SocialPlatform) => {
    switch (platform) {
      case SocialPlatform.INSTAGRAM:
        return <Instagram className="h-4 w-4" />;
      case SocialPlatform.FACEBOOK:
        return <Facebook className="h-4 w-4" />;
      case SocialPlatform.TWITTER:
        return <Twitter className="h-4 w-4" />;
      default:
        return <Image className="h-4 w-4" />;
    }
  };

  const handleImageGenerated = (imageUrl: string, prompt: string) => {
    setSelectedImage(null);
    setAiContent({
      imageUrl,
      caption: prompt,
      hashtags: ['#ai', '#generated', '#creative']
    });
    toast.success('Imagem gerada e pronta para uso!');
  };

  const handleTextGenerated = (text: string) => {
    setValue('description', text);
    toast.success('Texto aplicado ao formulário!');
  };

  const tabs = [
    { id: 'posts', label: 'Posts', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'create', label: 'Criar Post', icon: <Plus className="h-4 w-4" /> },
    { id: 'ai-images', label: 'IA - Imagens', icon: <Palette className="h-4 w-4" /> },
    { id: 'ai-text', label: 'IA - Texto', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'scheduled', label: 'Agendados', icon: <Calendar className="h-4 w-4" /> }
  ];

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem'
        }}>
          Marketing Digital
        </h1>
        <p style={{ color: '#6b7280' }}>
          Gerencie suas campanhas e conteúdo para redes sociais
        </p>
      </div>

      {/* Abas */}
      <div style={{
        borderBottom: '1px solid #e5e7eb',
        marginBottom: '2rem'
      }}>
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto'
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                border: 'none',
                backgroundColor: activeTab === tab.id ? '#2563eb' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#6b7280',
                borderRadius: '0.5rem 0.5rem 0 0',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conteúdo das Abas */}
      {activeTab === 'posts' && (
        <div>
          <div style={{ marginBottom: '2rem' }}>
            <button
              onClick={() => setActiveTab('create')}
              style={{
                padding: '0.875rem 1.5rem',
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
              + Criar Novo Post
            </button>
          </div>

          <div style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
          }}>
            {posts.map((post) => (
              <div
                key={post.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
                }}
              >
                <div style={{ marginBottom: '1rem' }}>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '0.5rem'
                  }}>
                    {post.title}
                  </h3>
                  <p style={{
                    color: '#6b7280',
                    fontSize: '0.875rem',
                    marginBottom: '1rem'
                  }}>
                    {post.description}
                  </p>
                </div>

                {post.imageUrl && (
                  <div style={{ marginBottom: '1rem' }}>
                    <img
                      src={post.imageUrl}
                      alt="Post image"
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                        borderRadius: '0.5rem'
                      }}
                    />
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                  flexWrap: 'wrap'
                }}>
                  {post.platforms.map((platform) => (
                    <span
                      key={platform}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        color: '#6b7280'
                      }}
                    >
                      {getPlatformIcon(platform)}
                      {platform}
                    </span>
                  ))}
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  {getStatusIcon(post.status)}
                  <span style={{
                    fontSize: '0.875rem',
                    color: '#6b7280'
                  }}>
                    {getStatusText(post.status)}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '0.5rem'
                }}>
                  {post.status === PostStatus.DRAFT && (
                    <button
                      onClick={() => publishPost(post.id, post.platforms)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px 0 rgba(14, 165, 233, 0.3)',
                        transition: 'all 0.2s ease-in-out'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(14, 165, 233, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px 0 rgba(14, 165, 233, 0.3)';
                      }}
                    >
                      Publicar
                    </button>
                  )}
                  <button
                    onClick={() => deletePost(post.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px 0 rgba(239, 68, 68, 0.3)',
                      transition: 'all 0.2s ease-in-out'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(239, 68, 68, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px 0 rgba(239, 68, 68, 0.3)';
                    }}
                  >
                    Deletar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '1.5rem'
          }}>
            Criar Novo Post
          </h2>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="title" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Título
              </label>
              <input
                id="title"
                type="text"
                {...register('title', { required: 'Título é obrigatório' })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
                placeholder="Título do post"
              />
              {errors.title && (
                <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
                  {errors.title.message}
                </p>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="description" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Descrição
              </label>
              <textarea
                id="description"
                {...register('description', { required: 'Descrição é obrigatória' })}
                rows={4}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
                placeholder="Conteúdo do post..."
              />
              {errors.description && (
                <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
                  {errors.description.message}
                </p>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Plataformas
              </label>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {Object.values(SocialPlatform).map((platform) => (
                  <label key={platform} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      value={platform}
                      {...register('platforms', { required: 'Selecione pelo menos uma plataforma' })}
                    />
                    <span style={{ fontSize: '0.875rem' }}>{platform}</span>
                  </label>
                ))}
              </div>
              {errors.platforms && (
                <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
                  {errors.platforms.message}
                </p>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="image" style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Imagem
              </label>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={generateAIContent}
                disabled={isGeneratingAI || !watchedDescription}
                style={{
                  padding: '0.875rem 1.5rem',
                  background: 'linear-gradient(135deg, #f2741f 0%, #e35a14 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: isGeneratingAI || !watchedDescription ? 'not-allowed' : 'pointer',
                  opacity: isGeneratingAI || !watchedDescription ? 0.5 : 1,
                  marginRight: '1rem',
                  boxShadow: '0 4px 14px 0 rgba(242, 116, 31, 0.4)',
                  transition: 'all 0.2s ease-in-out'
                }}
                onMouseEnter={(e) => {
                  if (!isGeneratingAI && watchedDescription) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(242, 116, 31, 0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isGeneratingAI && watchedDescription) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(242, 116, 31, 0.4)';
                  }
                }}
              >
                {isGeneratingAI ? '🔄 Gerando...' : '✨ Gerar com IA'}
              </button>
            </div>

            {aiContent && (
              <div style={{
                padding: '1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '0.5rem',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '0.5rem'
                }}>
                  Conteúdo Gerado por IA:
                </h4>
                <p style={{ marginBottom: '0.5rem' }}>{aiContent.caption}</p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {aiContent.hashtags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: '0.875rem 1.5rem',
                background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.5 : 1,
                boxShadow: '0 4px 14px 0 rgba(14, 165, 233, 0.4)',
                transition: 'all 0.2s ease-in-out'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(14, 165, 233, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(14, 165, 233, 0.4)';
                }
              }}
            >
              {isLoading ? 'Criando...' : 'Criar Post'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'ai-images' && (
        <AIImageGenerator onImageGenerated={handleImageGenerated} />
      )}

      {activeTab === 'ai-text' && (
        <AITextGenerator onTextGenerated={handleTextGenerated} />
      )}

      {activeTab === 'scheduled' && (
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '1rem'
          }}>
            Posts Agendados
          </h2>
          
          <div style={{
            backgroundColor: '#f9fafb',
            padding: '2rem',
            borderRadius: '0.5rem',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <p>Funcionalidade de agendamento será implementada em breve.</p>
            <p>Por enquanto, você pode criar posts e publicá-los imediatamente.</p>
          </div>
        </div>
      )}
    </div>
  );
}; 