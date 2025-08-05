import axios from 'axios';
import { SocialPlatform } from '../types';

// Configurações das APIs
const FACEBOOK_GRAPH_API_URL = 'https://graph.facebook.com/v18.0';
const INSTAGRAM_GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

interface FacebookPageInfo {
  id: string;
  name: string;
  access_token: string;
}

interface InstagramAccountInfo {
  id: string;
  username: string;
  media_count: number;
  followers_count: number;
}

interface PostResult {
  platform: string;
  success: boolean;
  postId?: string;
  error?: string;
}

// Publicar em múltiplas plataformas
export const publishToSocialMedia = async (post: any, platforms: SocialPlatform[]): Promise<PostResult[]> => {
  const results: PostResult[] = [];

  for (const platform of platforms) {
    try {
      let result: PostResult;

      switch (platform) {
        case SocialPlatform.FACEBOOK:
          result = await publishToFacebook(post);
          break;
        case SocialPlatform.INSTAGRAM:
          result = await publishToInstagram(post);
          break;
        case SocialPlatform.TWITTER:
          result = await publishToTwitter(post);
          break;
        default:
          result = {
            platform,
            success: false,
            error: 'Plataforma não suportada'
          };
      }

      results.push(result);
    } catch (error) {
      console.error(`Erro ao publicar no ${platform}:`, error);
      results.push({
        platform,
        success: false,
        error: 'Erro interno'
      });
    }
  }

  return results;
};

// Publicar no Facebook
export const publishToFacebook = async (post: any): Promise<PostResult> => {
  try {
    const pageId = process.env.FACEBOOK_PAGE_ID;
    const accessToken = process.env.FACEBOOK_ACCESS_TOKEN;

    if (!pageId || !accessToken) {
      throw new Error('Configurações do Facebook não encontradas');
    }

    const message = buildPostMessage(post);
    const postData: any = {
      message,
      access_token: accessToken
    };

    // Adicionar imagem se existir
    if (post.imageUrl) {
      postData.source = post.imageUrl;
    }

    const response = await axios.post(
      `${FACEBOOK_GRAPH_API_URL}/${pageId}/feed`,
      postData
    );

    return {
      platform: SocialPlatform.FACEBOOK,
      success: true,
      postId: response.data.id
    };
  } catch (error) {
    console.error('Erro ao publicar no Facebook:', error);
    return {
      platform: SocialPlatform.FACEBOOK,
      success: false,
      error: 'Erro ao publicar no Facebook'
    };
  }
};

// Publicar no Instagram
export const publishToInstagram = async (post: any): Promise<PostResult> => {
  try {
    const instagramAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
    const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

    if (!instagramAccountId || !accessToken) {
      throw new Error('Configurações do Instagram não encontradas');
    }

    const caption = buildPostMessage(post);
    const postData: any = {
      caption,
      access_token: accessToken
    };

    // Adicionar imagem se existir
    if (post.imageUrl) {
      postData.image_url = post.imageUrl;
    }

    const response = await axios.post(
      `${INSTAGRAM_GRAPH_API_URL}/${instagramAccountId}/media`,
      postData
    );

    // Publicar a mídia
    const publishResponse = await axios.post(
      `${INSTAGRAM_GRAPH_API_URL}/${instagramAccountId}/media_publish`,
      {
        creation_id: response.data.id,
        access_token: accessToken
      }
    );

    return {
      platform: SocialPlatform.INSTAGRAM,
      success: true,
      postId: publishResponse.data.id
    };
  } catch (error) {
    console.error('Erro ao publicar no Instagram:', error);
    return {
      platform: SocialPlatform.INSTAGRAM,
      success: false,
      error: 'Erro ao publicar no Instagram'
    };
  }
};

// Publicar no Twitter (simulado - requer API v2)
export const publishToTwitter = async (post: any): Promise<PostResult> => {
  try {
    // Simulação - em produção seria integrado com Twitter API v2
    console.log('Publicando no Twitter:', post.title);
    
    return {
      platform: SocialPlatform.TWITTER,
      success: true,
      postId: 'twitter_post_id'
    };
  } catch (error) {
    console.error('Erro ao publicar no Twitter:', error);
    return {
      platform: SocialPlatform.TWITTER,
      success: false,
      error: 'Erro ao publicar no Twitter'
    };
  }
};

// Construir mensagem do post
const buildPostMessage = (post: any): string => {
  let message = post.caption || post.description || post.title;

  // Adicionar hashtags se existirem
  if (post.hashtags && post.hashtags.length > 0) {
    const hashtagsText = post.hashtags
      .map((tag: string) => `#${tag.replace('#', '')}`)
      .join(' ');
    message += `\n\n${hashtagsText}`;
  }

  return message;
};

// Obter informações da página do Facebook
export const getFacebookPageInfo = async (): Promise<FacebookPageInfo | null> => {
  try {
    const pageId = process.env.FACEBOOK_PAGE_ID;
    const accessToken = process.env.FACEBOOK_ACCESS_TOKEN;

    if (!pageId || !accessToken) {
      return null;
    }

    const response = await axios.get(
      `${FACEBOOK_GRAPH_API_URL}/${pageId}`,
      {
        params: {
          fields: 'id,name,access_token',
          access_token: accessToken
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao obter informações da página do Facebook:', error);
    return null;
  }
};

// Obter informações da conta do Instagram
export const getInstagramAccountInfo = async (): Promise<InstagramAccountInfo | null> => {
  try {
    const instagramAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
    const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

    if (!instagramAccountId || !accessToken) {
      return null;
    }

    const response = await axios.get(
      `${INSTAGRAM_GRAPH_API_URL}/${instagramAccountId}`,
      {
        params: {
          fields: 'id,username,media_count,followers_count',
          access_token: accessToken
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao obter informações da conta do Instagram:', error);
    return null;
  }
};

// Upload de imagem
export const uploadImage = async (file: Express.Multer.File): Promise<string> => {
  try {
    // Em produção, isso seria integrado com um serviço de armazenamento
    // como AWS S3, Google Cloud Storage, etc.
    
    // Simulação de upload
    const imageUrl = `https://example.com/uploads/${file.filename}`;
    
    return imageUrl;
  } catch (error) {
    console.error('Erro ao fazer upload da imagem:', error);
    throw new Error('Erro ao fazer upload da imagem');
  }
};

// Agendar post
export const schedulePost = async (post: any, scheduledDate: Date): Promise<boolean> => {
  try {
    // Em produção, isso seria integrado com um sistema de agendamento
    // como cron jobs ou serviços como Zapier, IFTTT, etc.
    
    console.log(`Post agendado para ${scheduledDate}:`, post.title);
    
    return true;
  } catch (error) {
    console.error('Erro ao agendar post:', error);
    return false;
  }
};

// Obter estatísticas de engajamento
export const getEngagementStats = async (postId: string, platform: SocialPlatform): Promise<any> => {
  try {
    // Em produção, isso seria integrado com APIs de análise das redes sociais
    
    // Simulação de estatísticas
    return {
      likes: Math.floor(Math.random() * 1000),
      comments: Math.floor(Math.random() * 100),
      shares: Math.floor(Math.random() * 50),
      reach: Math.floor(Math.random() * 5000)
    };
  } catch (error) {
    console.error('Erro ao obter estatísticas de engajamento:', error);
    return null;
  }
};

// Verificar status das APIs
export const checkApiStatus = async (): Promise<{ [key: string]: boolean }> => {
  const status = {
    facebook: false,
    instagram: false,
    twitter: false
  };

  try {
    // Verificar Facebook
    if (process.env.FACEBOOK_ACCESS_TOKEN) {
      const fbInfo = await getFacebookPageInfo();
      status.facebook = !!fbInfo;
    }

    // Verificar Instagram
    if (process.env.INSTAGRAM_ACCESS_TOKEN) {
      const igInfo = await getInstagramAccountInfo();
      status.instagram = !!igInfo;
    }

    // Twitter sempre simulado por enquanto
    status.twitter = true;

  } catch (error) {
    console.error('Erro ao verificar status das APIs:', error);
  }

  return status;
}; 