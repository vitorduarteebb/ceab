import { Request, Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../types';
import { createAuditLog } from '../utils/audit';
import { generateAIContent, generateTextWithChatGPT, publishToSocialMedia } from '../services/aiService';
import { uploadImage } from '../services/socialMediaService';

// Obter todos os posts
export const getPosts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, image_url, caption, hashtags, platforms, 
              scheduled_date, published_date, status, created_at, updated_at
       FROM social_media_posts 
       ORDER BY created_at DESC`
    );

    const posts = result.rows.map(post => ({
      ...post,
      hashtags: post.hashtags || [],
      platforms: post.platforms || []
    }));

    res.json({ success: true, data: posts });
  } catch (error) {
    console.error('Erro ao buscar posts:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Criar novo post
export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, platforms, scheduledDate, imageUrl, caption, hashtags } = req.body;

    if (!title || !description || !platforms || platforms.length === 0) {
      res.status(400).json({ success: false, error: 'Título, descrição e plataformas são obrigatórios' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO social_media_posts 
       (title, description, image_url, caption, hashtags, platforms, scheduled_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        title,
        description,
        imageUrl || null,
        caption || description,
        hashtags || [],
        platforms,
        scheduledDate ? new Date(scheduledDate) : null,
        scheduledDate ? 'scheduled' : 'draft',
        req.user?.id
      ]
    );

    const newPost = result.rows[0];

    // Log de auditoria
    await createAuditLog(req, 'CREATE_POST', 'social_media_posts', newPost.id, null, newPost);

    res.status(201).json({ success: true, data: newPost });
  } catch (error) {
    console.error('Erro ao criar post:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Atualizar post
export const updatePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, platforms, scheduledDate, imageUrl, caption, hashtags, status } = req.body;

    const result = await pool.query(
      `UPDATE social_media_posts 
       SET title = $1, description = $2, image_url = $3, caption = $4, 
           hashtags = $5, platforms = $6, scheduled_date = $7, status = $8, updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        title,
        description,
        imageUrl,
        caption,
        hashtags || [],
        platforms,
        scheduledDate ? new Date(scheduledDate) : null,
        status,
        id
      ]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Post não encontrado' });
      return;
    }

    const updatedPost = result.rows[0];

    // Log de auditoria
    await createAuditLog(req, 'UPDATE_POST', 'social_media_posts', id, null, updatedPost);

    res.json({ success: true, data: updatedPost });
  } catch (error) {
    console.error('Erro ao atualizar post:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Deletar post
export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM social_media_posts WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Post não encontrado' });
      return;
    }

    // Log de auditoria
    await createAuditLog(req, 'DELETE_POST', 'social_media_posts', id);

    res.json({ success: true, message: 'Post deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar post:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Gerar conteúdo com IA
export const generateAIContent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      res.status(400).json({ success: false, error: 'Prompt é obrigatório' });
      return;
    }

    const aiContent = await generateAIContent(prompt);

    res.json({ success: true, data: aiContent });
  } catch (error) {
    console.error('Erro ao gerar conteúdo com IA:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Gerar texto com ChatGPT
export const generateTextContent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { prompt, contentType, tone, length } = req.body;

    if (!prompt) {
      res.status(400).json({ success: false, error: 'Prompt é obrigatório' });
      return;
    }

    const textContent = await generateTextWithChatGPT(prompt, contentType, tone, length);

    res.json({ success: true, data: textContent });
  } catch (error) {
    console.error('Erro ao gerar texto com ChatGPT:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Publicar post
export const publishPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { platforms } = req.body;

    // Buscar o post
    const postResult = await pool.query(
      'SELECT * FROM social_media_posts WHERE id = $1',
      [id]
    );

    if (postResult.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Post não encontrado' });
      return;
    }

    const post = postResult.rows[0];

    // Publicar nas redes sociais
    const publishResults = await publishToSocialMedia(post, platforms);

    // Atualizar status do post
    await pool.query(
      `UPDATE social_media_posts 
       SET status = 'published', published_date = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [id]
    );

    // Log de auditoria
    await createAuditLog(req, 'PUBLISH_POST', 'social_media_posts', id, null, { platforms, results: publishResults });

    res.json({ success: true, message: 'Post publicado com sucesso', data: publishResults });
  } catch (error) {
    console.error('Erro ao publicar post:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Agendar post
export const schedulePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { scheduledDate } = req.body;

    if (!scheduledDate) {
      res.status(400).json({ success: false, error: 'Data de agendamento é obrigatória' });
      return;
    }

    const result = await pool.query(
      `UPDATE social_media_posts 
       SET scheduled_date = $1, status = 'scheduled', updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [new Date(scheduledDate), id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'Post não encontrado' });
      return;
    }

    const updatedPost = result.rows[0];

    // Log de auditoria
    await createAuditLog(req, 'SCHEDULE_POST', 'social_media_posts', id, null, { scheduledDate });

    res.json({ success: true, data: updatedPost });
  } catch (error) {
    console.error('Erro ao agendar post:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Upload de imagem
export const uploadImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: 'Nenhuma imagem enviada' });
      return;
    }

    const imageUrl = await uploadImage(req.file);

    res.json({ success: true, data: { imageUrl } });
  } catch (error) {
    console.error('Erro ao fazer upload da imagem:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

// Obter estatísticas de marketing
export const getMarketingStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total_posts,
        COUNT(CASE WHEN status = 'published' THEN 1 END) as published_posts,
        COUNT(CASE WHEN status = 'scheduled' THEN 1 END) as scheduled_posts,
        COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft_posts
      FROM social_media_posts
    `);

    const stats = statsResult.rows[0];

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
}; 