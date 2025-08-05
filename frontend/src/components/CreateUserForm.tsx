import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { userService } from '../services/userService';
import { toast } from 'react-hot-toast';

interface CreateUserFormData {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'marketing' | 'finance';
}

interface CreateUserFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const CreateUserForm: React.FC<CreateUserFormProps> = ({ onSuccess, onCancel }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormData>();

  const onSubmit = async (data: CreateUserFormData) => {
    try {
      setIsLoading(true);
      await userService.createUser(data);
      toast.success('Usuário criado com sucesso!');
      reset();
      onSuccess?.();
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      toast.error('Erro ao criar usuário. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '0.75rem',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      maxWidth: '500px',
      width: '100%'
    }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem'
        }}>
          Criar Novo Usuário
        </h3>
        <p style={{ color: '#6b7280' }}>
          Preencha os dados do novo usuário
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="name" style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Nome Completo
          </label>
          <input
            id="name"
            type="text"
            {...register('name', {
              required: 'Nome é obrigatório',
              minLength: {
                value: 2,
                message: 'Nome deve ter pelo menos 2 caracteres',
              },
            })}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
            placeholder="Nome completo"
          />
          {errors.name && (
            <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
              {errors.name.message}
            </p>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="email" style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            E-mail
          </label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'E-mail é obrigatório',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'E-mail inválido',
              },
            })}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
            placeholder="seu@email.com"
          />
          {errors.email && (
            <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
              {errors.email.message}
            </p>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="password" style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Senha
          </label>
          <input
            id="password"
            type="password"
            {...register('password', {
              required: 'Senha é obrigatória',
              minLength: {
                value: 6,
                message: 'Senha deve ter pelo menos 6 caracteres',
              },
            })}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
            placeholder="••••••••"
          />
          {errors.password && (
            <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
              {errors.password.message}
            </p>
          )}
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="role" style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '0.5rem'
          }}>
            Perfil
          </label>
          <select
            id="role"
            {...register('role', {
              required: 'Perfil é obrigatório',
            })}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              backgroundColor: 'white'
            }}
          >
            <option value="">Selecione um perfil</option>
            <option value="admin">Administrador</option>
            <option value="marketing">Marketing</option>
            <option value="finance">Financeiro</option>
          </select>
          {errors.role && (
            <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#dc2626' }}>
              {errors.role.message}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '0.875rem 1rem',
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
            {isLoading ? 'Criando...' : 'Criar Usuário'}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '0.875rem 1rem',
                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 14px 0 rgba(107, 114, 128, 0.4)',
                transition: 'all 0.2s ease-in-out'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(107, 114, 128, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(107, 114, 128, 0.4)';
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}; 