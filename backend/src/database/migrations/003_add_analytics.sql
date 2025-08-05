-- Migração 003: Sistema de analytics
-- Data: 2024-01-15
-- Descrição: Adiciona tabelas para analytics e métricas

-- Tabela de métricas de posts
CREATE TABLE IF NOT EXISTS post_analytics (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES marketing_posts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    likes INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    engagement_rate DECIMAL(5,2) DEFAULT 0,
    reach INTEGER DEFAULT 0,
    impressions INTEGER DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de métricas de usuários
CREATE TABLE IF NOT EXISTS user_analytics (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    page VARCHAR(100),
    session_duration INTEGER, -- em segundos
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de métricas financeiras
CREATE TABLE IF NOT EXISTS financial_analytics (
    id SERIAL PRIMARY KEY,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    total_expenses DECIMAL(12,2) DEFAULT 0,
    net_profit DECIMAL(12,2) DEFAULT 0,
    profit_margin DECIMAL(5,2) DEFAULT 0,
    revenue_growth DECIMAL(5,2) DEFAULT 0,
    expense_growth DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de configurações de analytics
CREATE TABLE IF NOT EXISTS analytics_config (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_post_analytics_post_id ON post_analytics(post_id);
CREATE INDEX IF NOT EXISTS idx_post_analytics_platform ON post_analytics(platform);
CREATE INDEX IF NOT EXISTS idx_post_analytics_recorded_at ON post_analytics(recorded_at);
CREATE INDEX IF NOT EXISTS idx_user_analytics_user_id ON user_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_user_analytics_action ON user_analytics(action);
CREATE INDEX IF NOT EXISTS idx_user_analytics_created_at ON user_analytics(created_at);
CREATE INDEX IF NOT EXISTS idx_financial_analytics_period ON financial_analytics(period_start, period_end);

-- Inserir configurações padrão de analytics
INSERT INTO analytics_config (key, value, description) VALUES
('tracking_enabled', 'true', 'Habilitar rastreamento de analytics'),
('retention_days', '365', 'Dias para manter dados de analytics'),
('privacy_compliant', 'true', 'Conformidade com LGPD/GDPR'),
('auto_cleanup', 'true', 'Limpeza automática de dados antigos')
ON CONFLICT (key) DO NOTHING;

-- Comentários das tabelas
COMMENT ON TABLE post_analytics IS 'Métricas de performance dos posts de marketing';
COMMENT ON TABLE user_analytics IS 'Métricas de comportamento dos usuários';
COMMENT ON TABLE financial_analytics IS 'Métricas financeiras agregadas';
COMMENT ON TABLE analytics_config IS 'Configurações do sistema de analytics'; 