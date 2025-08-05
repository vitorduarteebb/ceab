import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

// Schemas de validação
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email deve ser válido',
    'any.required': 'Email é obrigatório'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Senha deve ter pelo menos 6 caracteres',
    'any.required': 'Senha é obrigatória'
  })
});

const userCreateSchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.min': 'Nome deve ter pelo menos 2 caracteres',
    'string.max': 'Nome deve ter no máximo 255 caracteres',
    'any.required': 'Nome é obrigatório'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email deve ser válido',
    'any.required': 'Email é obrigatório'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Senha deve ter pelo menos 6 caracteres',
    'any.required': 'Senha é obrigatória'
  }),
  role: Joi.string().valid('admin', 'marketing', 'finance').required().messages({
    'any.only': 'Role deve ser admin, marketing ou finance',
    'any.required': 'Role é obrigatório'
  })
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Senha atual é obrigatória'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Nova senha deve ter pelo menos 6 caracteres',
    'any.required': 'Nova senha é obrigatória'
  })
});

const revenueSchema = Joi.object({
  description: Joi.string().min(3).max(500).required().messages({
    'string.min': 'Descrição deve ter pelo menos 3 caracteres',
    'string.max': 'Descrição deve ter no máximo 500 caracteres',
    'any.required': 'Descrição é obrigatória'
  }),
  amount: Joi.number().positive().required().messages({
    'number.positive': 'Valor deve ser positivo',
    'any.required': 'Valor é obrigatório'
  }),
  category: Joi.string().max(100).optional().messages({
    'string.max': 'Categoria deve ter no máximo 100 caracteres'
  }),
  date: Joi.date().iso().required().messages({
    'date.base': 'Data deve ser válida',
    'any.required': 'Data é obrigatória'
  })
});

const expenseSchema = Joi.object({
  description: Joi.string().min(3).max(500).required().messages({
    'string.min': 'Descrição deve ter pelo menos 3 caracteres',
    'string.max': 'Descrição deve ter no máximo 500 caracteres',
    'any.required': 'Descrição é obrigatória'
  }),
  amount: Joi.number().positive().required().messages({
    'number.positive': 'Valor deve ser positivo',
    'any.required': 'Valor é obrigatório'
  }),
  category: Joi.string().max(100).optional().messages({
    'string.max': 'Categoria deve ter no máximo 100 caracteres'
  }),
  date: Joi.date().iso().required().messages({
    'date.base': 'Data deve ser válida',
    'any.required': 'Data é obrigatória'
  })
});

const marketingPostSchema = Joi.object({
  title: Joi.string().min(3).max(255).required().messages({
    'string.min': 'Título deve ter pelo menos 3 caracteres',
    'string.max': 'Título deve ter no máximo 255 caracteres',
    'any.required': 'Título é obrigatório'
  }),
  description: Joi.string().max(1000).optional().messages({
    'string.max': 'Descrição deve ter no máximo 1000 caracteres'
  }),
  caption: Joi.string().max(2200).optional().messages({
    'string.max': 'Legenda deve ter no máximo 2200 caracteres'
  }),
  hashtags: Joi.array().items(Joi.string().max(50)).max(30).optional().messages({
    'array.max': 'Máximo de 30 hashtags permitidas',
    'string.max': 'Hashtag deve ter no máximo 50 caracteres'
  }),
  scheduled_date: Joi.date().iso().optional().messages({
    'date.base': 'Data de agendamento deve ser válida'
  }),
  platforms: Joi.array().items(Joi.string().valid('facebook', 'instagram')).min(1).required().messages({
    'array.min': 'Pelo menos uma plataforma deve ser selecionada',
    'any.only': 'Plataformas válidas são facebook e instagram',
    'any.required': 'Plataformas são obrigatórias'
  })
});

const generateAIContentSchema = Joi.object({
  title: Joi.string().min(3).max(255).required().messages({
    'string.min': 'Título deve ter pelo menos 3 caracteres',
    'string.max': 'Título deve ter no máximo 255 caracteres',
    'any.required': 'Título é obrigatório'
  }),
  description: Joi.string().max(1000).optional().messages({
    'string.max': 'Descrição deve ter no máximo 1000 caracteres'
  })
});

// Middleware de validação genérico
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({ error: errorMessage });
    }
    
    next();
  };
};

// Middlewares específicos
export const validateLogin = validate(loginSchema);
export const validateUserCreate = validate(userCreateSchema);
export const validateChangePassword = validate(changePasswordSchema);
export const validateRevenue = validate(revenueSchema);
export const validateExpense = validate(expenseSchema);
export const validateMarketingPost = validate(marketingPostSchema);
export const validateGenerateAIContent = validate(generateAIContentSchema);

// Validação de parâmetros de query
export const validatePagination = (req: Request, res: Response, next: NextFunction) => {
  const { page, limit } = req.query;
  
  if (page && (!Number.isInteger(Number(page)) || Number(page) < 1)) {
    return res.status(400).json({ error: 'Página deve ser um número inteiro positivo' });
  }
  
  if (limit && (!Number.isInteger(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)) {
    return res.status(400).json({ error: 'Limite deve ser um número entre 1 e 100' });
  }
  
  next();
};

// Validação de IDs
export const validateId = (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id || req.params.postId || req.params.revenueId || req.params.expenseId || req.params.userId;
  
  if (!id || !Number.isInteger(Number(id)) || Number(id) < 1) {
    return res.status(400).json({ error: 'ID deve ser um número inteiro positivo' });
  }
  
  next();
}; 