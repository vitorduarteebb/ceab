import cron from 'node-cron';
import pool from '../config/database';
import socialMediaService from './socialMediaService';
import { logInfo, logError } from '../config/logger';

export class SchedulerService {
  private jobs: Map<string, cron.ScheduledTask> = new Map();

  constructor() {
    this.initializeScheduler();
  }

  private async initializeScheduler() {
    try {
      // Verificar posts agendados a cada minuto
      cron.schedule('* * * * *', () => {
        this.checkScheduledPosts();
      });

      // Limpar logs antigos diariamente às 2h da manhã
      cron.schedule('0 2 * * *', () => {
        this.cleanOldLogs();
      });

      logInfo('Scheduler inicializado com sucesso');
    } catch (error) {
      logError('Erro ao inicializar scheduler:', error);
    }
  }

  private async checkScheduledPosts() {
    try {
      const result = await pool.query(
        `SELECT * FROM marketing_posts 
         WHERE status = 'scheduled' 
         AND scheduled_date <= NOW() 
         AND scheduled_date > NOW() - INTERVAL '1 minute'`
      );

      for (const post of result.rows) {
        await this.publishScheduledPost(post);
      }
    } catch (error) {
      logError('Erro ao verificar posts agendados:', error);
    }
  }

  private async publishScheduledPost(post: any) {
    try {
      logInfo(`Publicando post agendado: ${post.id}`);

      // Preparar mensagem para redes sociais
      let message = post.caption || post.title;
      if (post.hashtags && post.hashtags.length > 0) {
        message += '\n\n' + post.hashtags.map((tag: string) => `#${tag}`).join(' ');
      }

      // Publicar nas redes sociais
      const publishResults = await socialMediaService.postToMultiplePlatforms({
        platform: 'all',
        message: message,
        image_url: post.image_url
      });

      // Atualizar status do post
      await pool.query(
        'UPDATE marketing_posts SET status = $1, published_date = CURRENT_TIMESTAMP WHERE id = $2',
        ['published', post.id]
      );

      logInfo(`Post ${post.id} publicado com sucesso`, { results: publishResults });
    } catch (error) {
      logError(`Erro ao publicar post agendado ${post.id}:`, error);
      
      // Marcar post como falhou
      await pool.query(
        'UPDATE marketing_posts SET status = $1 WHERE id = $2',
        ['failed', post.id]
      );
    }
  }

  private async cleanOldLogs() {
    try {
      // Manter logs por 90 dias
      const result = await pool.query(
        'DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL \'90 days\''
      );

      logInfo(`Logs antigos removidos: ${result.rowCount} registros`);
    } catch (error) {
      logError('Erro ao limpar logs antigos:', error);
    }
  }

  // Agendar um post específico
  public async schedulePost(postId: number, scheduledDate: Date) {
    try {
      const result = await pool.query(
        'UPDATE marketing_posts SET status = $1, scheduled_date = $2 WHERE id = $3 RETURNING *',
        ['scheduled', scheduledDate, postId]
      );

      if (result.rows.length > 0) {
        logInfo(`Post ${postId} agendado para ${scheduledDate}`);
        return result.rows[0];
      }

      throw new Error('Post não encontrado');
    } catch (error) {
      logError(`Erro ao agendar post ${postId}:`, error);
      throw error;
    }
  }

  // Cancelar agendamento de um post
  public async cancelScheduledPost(postId: number) {
    try {
      const result = await pool.query(
        'UPDATE marketing_posts SET status = $1, scheduled_date = NULL WHERE id = $2 AND status = $3 RETURNING *',
        ['draft', postId, 'scheduled']
      );

      if (result.rows.length > 0) {
        logInfo(`Agendamento do post ${postId} cancelado`);
        return result.rows[0];
      }

      throw new Error('Post agendado não encontrado');
    } catch (error) {
      logError(`Erro ao cancelar agendamento do post ${postId}:`, error);
      throw error;
    }
  }

  // Obter posts agendados
  public async getScheduledPosts() {
    try {
      const result = await pool.query(
        `SELECT mp.*, u.name as created_by_name
         FROM marketing_posts mp
         LEFT JOIN users u ON mp.created_by = u.id
         WHERE mp.status = 'scheduled'
         ORDER BY mp.scheduled_date ASC`
      );

      return result.rows;
    } catch (error) {
      logError('Erro ao buscar posts agendados:', error);
      throw error;
    }
  }

  // Verificar status das APIs de redes sociais
  public async checkSocialMediaStatus() {
    try {
      const status = await socialMediaService.validateTokens();
      logInfo('Status das APIs de redes sociais:', status);
      return status;
    } catch (error) {
      logError('Erro ao verificar status das APIs:', error);
      throw error;
    }
  }

  // Parar o scheduler
  public stop() {
    this.jobs.forEach((job, key) => {
      job.stop();
      logInfo(`Job ${key} parado`);
    });
    this.jobs.clear();
  }
}

export default new SchedulerService(); 