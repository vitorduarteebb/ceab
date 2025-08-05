import axios from 'axios';
import { AIGeneratedContent } from '../types';
import { Pool } from 'pg';
import crypto from 'crypto';

// Configuração do banco de dados
const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Função para descriptografar valores
const decryptValue = (encryptedValue: string): string => {
  try {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(process.env.JWT_SECRET || 'fallback', 'salt', 32);
    const parts = encryptedValue.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipher(algorithm, key);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    return encryptedValue; // Retorna o valor original se não conseguir descriptografar
  }
};

// Função para obter a API key do OpenAI do banco de dados
const getOpenAIAPIKey = async (): Promise<string> => {
  try {
    const result = await pool.query('SELECT value, is_encrypted FROM system_settings WHERE key = $1', ['openai_api_key']);
    
    if (result.rows.length === 0) {
      // Fallback para variável de ambiente
      return process.env.OPENAI_API_KEY || '';
    }

    const setting = result.rows[0];
    return setting.is_encrypted ? decryptValue(setting.value) : setting.value;
  } catch (error) {
    console.error('Erro ao buscar API key do OpenAI:', error);
    // Fallback para variável de ambiente
    return process.env.OPENAI_API_KEY || '';
  }
};

const OPENAI_API_URL = 'https://api.openai.com/v1';

// Configuração da API DALL-E
const DALLE_API_URL = 'https://api.openai.com/v1/images/generations';

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface DALLERequest {
  prompt: string;
  n: number;
  size: string;
  response_format: string;
}

// Gerar conteúdo com IA (texto e hashtags)
export const generateAIContent = async (prompt: string): Promise<AIGeneratedContent> => {
  try {
    const openaiApiKey = await getOpenAIAPIKey();
    
    if (!openaiApiKey) {
      throw new Error('Chave da API OpenAI não configurada');
    }

    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `Você é um especialista em marketing digital e redes sociais. 
        Sua tarefa é criar conteúdo envolvente e hashtags relevantes para posts de redes sociais.
        
        Regras:
        1. Crie uma legenda atrativa e envolvente baseada no prompt fornecido
        2. Gere 5-8 hashtags relevantes e populares
        3. A legenda deve ter entre 100-200 caracteres
        4. Use linguagem moderna e conversacional
        5. Inclua call-to-action quando apropriado
        
        Formato de resposta:
        {
          "caption": "legenda aqui",
          "hashtags": ["hashtag1", "hashtag2", "hashtag3"]
        }`
      },
      {
        role: 'user',
        content: `Crie conteúdo para redes sociais baseado neste prompt: "${prompt}"`
      }
    ];

    const response = await axios.post(
      `${OPENAI_API_URL}/chat/completions`,
      {
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 300,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    
    // Tentar fazer parse do JSON
    try {
      const parsedContent = JSON.parse(content);
      return {
        imageUrl: '', // Será gerada separadamente
        caption: parsedContent.caption || prompt,
        hashtags: parsedContent.hashtags || []
      };
    } catch {
      // Se não conseguir fazer parse, usar o conteúdo como legenda
      return {
        imageUrl: '',
        caption: content || prompt,
        hashtags: []
      };
    }
  } catch (error) {
    console.error('Erro ao gerar conteúdo com IA:', error);
    
    // Fallback: retornar conteúdo básico
    return {
      imageUrl: '',
      caption: prompt,
      hashtags: ['marketing', 'digital', 'socialmedia']
    };
  }
};

// Gerar imagem com DALL-E
export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const openaiApiKey = await getOpenAIAPIKey();
    
    if (!openaiApiKey) {
      throw new Error('Chave da API OpenAI não configurada');
    }

    const dalleRequest: DALLERequest = {
      prompt: `${prompt}. Estilo moderno, profissional, cores vibrantes, alta qualidade`,
      n: 1,
      size: '1024x1024',
      response_format: 'url'
    };

    const response = await axios.post(
      DALLE_API_URL,
      dalleRequest,
      {
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.data[0].url;
  } catch (error) {
    console.error('Erro ao gerar imagem com DALL-E:', error);
    throw new Error('Erro ao gerar imagem');
  }
};

// Gerar conteúdo completo (texto + imagem)
export const generateCompleteContent = async (prompt: string): Promise<AIGeneratedContent> => {
  try {
    // Gerar texto primeiro
    const textContent = await generateAIContent(prompt);
    
    // Gerar imagem baseada no prompt
    const imageUrl = await generateImage(prompt);
    
    return {
      ...textContent,
      imageUrl
    };
  } catch (error) {
    console.error('Erro ao gerar conteúdo completo:', error);
    throw error;
  }
};

// Otimizar hashtags para diferentes plataformas
export const optimizeHashtags = (hashtags: string[], platform: string): string[] => {
  const platformLimits = {
    instagram: 30,
    facebook: 20,
    twitter: 5
  };

  const limit = platformLimits[platform as keyof typeof platformLimits] || 10;
  
  // Retornar hashtags limitadas para a plataforma
  return hashtags.slice(0, limit);
};

// Gerar sugestões de horários de postagem
export const generatePostingSuggestions = (): string[] => {
  const suggestions = [
    '09:00 - Horário de pico de engajamento',
    '12:00 - Horário de almoço',
    '15:00 - Final da tarde',
    '18:00 - Horário de saída do trabalho',
    '20:00 - Horário de lazer',
    '21:00 - Horário de maior engajamento'
  ];
  
  return suggestions;
};

// Analisar tendências de hashtags
export const analyzeHashtagTrends = async (hashtags: string[]): Promise<any[]> => {
  try {
    // Simulação de análise de tendências
    // Em produção, isso seria integrado com APIs de análise de redes sociais
    
    return hashtags.map(hashtag => ({
      hashtag,
      popularity: Math.floor(Math.random() * 100),
      trend: Math.random() > 0.5 ? 'up' : 'down',
      suggested: Math.random() > 0.7
    }));
  } catch (error) {
    console.error('Erro ao analisar tendências:', error);
    return [];
  }
};

// Gerar texto com ChatGPT
export const generateTextWithChatGPT = async (
  prompt: string, 
  contentType: string = 'post', 
  tone: string = 'profissional',
  length: string = 'médio'
): Promise<{ text: string; suggestions: string[] }> => {
  try {
    const openaiApiKey = await getOpenAIAPIKey();
    
    if (!openaiApiKey) {
      throw new Error('Chave da API OpenAI não configurada');
    }

    const contentTypes = {
      post: 'post para redes sociais',
      caption: 'legenda para imagem',
      article: 'artigo de blog',
      email: 'email marketing',
      ad: 'anúncio publicitário',
      bio: 'biografia de perfil'
    };

    const tones = {
      profissional: 'profissional e formal',
      casual: 'casual e amigável',
      motivacional: 'motivacional e inspirador',
      humorístico: 'humorístico e divertido',
      urgente: 'urgente e persuasivo'
    };

    const lengths = {
      curto: '50-100 caracteres',
      médio: '100-200 caracteres',
      longo: '200-500 caracteres'
    };

    const contentTypeText = contentTypes[contentType as keyof typeof contentTypes] || 'texto';
    const toneText = tones[tone as keyof typeof tones] || 'profissional';
    const lengthText = lengths[length as keyof typeof lengths] || 'médio';

    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `Você é um especialista em marketing digital e criação de conteúdo. 
        Sua tarefa é criar ${contentTypeText} com tom ${toneText} e tamanho ${lengthText}.
        
        Regras:
        1. Crie conteúdo original e envolvente
        2. Use linguagem apropriada para o tom solicitado
        3. Mantenha o tamanho solicitado
        4. Inclua call-to-action quando apropriado
        5. Seja criativo e relevante
        
        Formato de resposta:
        {
          "text": "texto principal aqui",
          "suggestions": ["sugestão 1", "sugestão 2", "sugestão 3"]
        }`
      },
      {
        role: 'user',
        content: `Crie ${contentTypeText} com tom ${toneText} baseado neste prompt: "${prompt}"`
      }
    ];

    const response = await axios.post(
      `${OPENAI_API_URL}/chat/completions`,
      {
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 500,
        temperature: 0.8
      },
      {
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    
    // Tentar fazer parse do JSON
    try {
      const parsedContent = JSON.parse(content);
      return {
        text: parsedContent.text || prompt,
        suggestions: parsedContent.suggestions || []
      };
    } catch {
      // Se não conseguir fazer parse, usar o conteúdo como texto
      return {
        text: content || prompt,
        suggestions: []
      };
    }
  } catch (error) {
    console.error('Erro ao gerar texto com ChatGPT:', error);
    
    // Fallback: retornar conteúdo básico
    return {
      text: prompt,
      suggestions: []
    };
  }
}; 