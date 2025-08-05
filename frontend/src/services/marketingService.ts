import { apiService } from './api';
import { 
  SocialMediaPost, 
  PostCreationData, 
  AIGeneratedContent,
  SocialPlatform 
} from '../types';

class MarketingService {
  async getPosts(): Promise<SocialMediaPost[]> {
    const response = await apiService.get<SocialMediaPost[]>('/marketing/posts');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao buscar posts');
    }
    return response.data;
  }

  async createPost(postData: PostCreationData): Promise<SocialMediaPost> {
    const response = await apiService.post<SocialMediaPost>('/marketing/posts', postData);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao criar post');
    }
    return response.data;
  }

  async updatePost(id: string, postData: Partial<SocialMediaPost>): Promise<SocialMediaPost> {
    const response = await apiService.put<SocialMediaPost>(`/marketing/posts/${id}`, postData);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao atualizar post');
    }
    return response.data;
  }

  async deletePost(id: string): Promise<void> {
    const response = await apiService.delete(`/marketing/posts/${id}`);
    if (!response.success) {
      throw new Error(response.error || 'Erro ao deletar post');
    }
  }

  async generateAIContent(prompt: string): Promise<AIGeneratedContent> {
    const response = await apiService.post<AIGeneratedContent>('/marketing/ai/generate', { prompt });
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao gerar conteúdo com IA');
    }
    return response.data;
  }

  async generateTextContent(prompt: string, contentType: string, tone: string, length: string): Promise<{ text: string; suggestions: string[] }> {
    const response = await apiService.post<{ text: string; suggestions: string[] }>('/marketing/ai/generate-text', { 
      prompt, 
      contentType, 
      tone, 
      length 
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao gerar texto com IA');
    }
    return response.data;
  }

  async publishPost(id: string, platforms: SocialPlatform[]): Promise<void> {
    const response = await apiService.post(`/marketing/posts/${id}/publish`, { platforms });
    if (!response.success) {
      throw new Error(response.error || 'Erro ao publicar post');
    }
  }

  async schedulePost(id: string, scheduledDate: Date): Promise<SocialMediaPost> {
    const response = await apiService.post<SocialMediaPost>(`/marketing/posts/${id}/schedule`, { scheduledDate });
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao agendar post');
    }
    return response.data;
  }

  async uploadImage(file: File): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await apiService.upload<{ imageUrl: string }>('/marketing/upload-image', formData);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Erro ao fazer upload da imagem');
    }
    return response.data;
  }
}

export const marketingService = new MarketingService(); 