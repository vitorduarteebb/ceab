import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CreateUserForm } from '../components/CreateUserForm';

export const Users: React.FC = () => {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Verificar se o usuário é admin
  if (user?.role !== 'admin') {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        color: '#dc2626'
      }}>
        <h2>Acesso Negado</h2>
        <p>Apenas administradores podem acessar esta página.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem'
        }}>
          Gerenciamento de Usuários
        </h1>
        <p style={{ color: '#6b7280' }}>
          Gerencie os usuários do sistema
        </p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={() => setShowCreateForm(true)}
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
          + Criar Novo Usuário
        </button>
      </div>

      {showCreateForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <CreateUserForm
              onSuccess={() => {
                setShowCreateForm(false);
                // Aqui você pode adicionar lógica para atualizar a lista de usuários
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}

      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
      }}>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: '600',
          color: '#111827',
          marginBottom: '1rem'
        }}>
          Lista de Usuários
        </h3>
        
        <div style={{
          backgroundColor: '#f9fafb',
          padding: '1rem',
          borderRadius: '0.5rem',
          textAlign: 'center',
          color: '#6b7280'
        }}>
          <p>Funcionalidade de listagem de usuários será implementada em breve.</p>
          <p>Por enquanto, você pode criar novos usuários usando o botão acima.</p>
        </div>
      </div>
    </div>
  );
}; 