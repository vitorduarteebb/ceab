import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Instagram, 
  Calendar,
  Eye,
  Heart
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface DashboardStats {
  totalPosts: number;
  totalEngagement: number;
  totalRevenue: number;
  totalExpenses: number;
  activeUsers: number;
  scheduledPosts: number;
}

const mockData = {
  posts: [
    { month: 'Jan', posts: 12, engagement: 2400 },
    { month: 'Fev', posts: 15, engagement: 3200 },
    { month: 'Mar', posts: 18, engagement: 4100 },
    { month: 'Abr', posts: 22, engagement: 5200 },
    { month: 'Mai', posts: 25, engagement: 6100 },
    { month: 'Jun', posts: 28, engagement: 7200 },
  ],
  revenue: [
    { month: 'Jan', revenue: 12000, expenses: 8000 },
    { month: 'Fev', revenue: 15000, expenses: 9000 },
    { month: 'Mar', revenue: 18000, expenses: 11000 },
    { month: 'Abr', revenue: 22000, expenses: 13000 },
    { month: 'Mai', revenue: 25000, expenses: 15000 },
    { month: 'Jun', revenue: 28000, expenses: 17000 },
  ],
  platformData: [
    { name: 'Instagram', value: 45, color: '#E4405F' },
    { name: 'Facebook', value: 35, color: '#1877F2' },
    { name: 'Twitter', value: 20, color: '#1DA1F2' },
  ]
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalPosts: 0,
    totalEngagement: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    activeUsers: 0,
    scheduledPosts: 0,
  });

  useEffect(() => {
    // Simular carregamento de dados
    setTimeout(() => {
      setStats({
        totalPosts: 156,
        totalEngagement: 28400,
        totalRevenue: 158000,
        totalExpenses: 89000,
        activeUsers: 12,
        scheduledPosts: 8,
      });
    }, 1000);
  }, []);

  const isAdmin = user?.role === UserRole.ADMIN;
  const isMarketing = user?.role === UserRole.MARKETING;
  const isFinance = user?.role === UserRole.FINANCE;

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    change?: string;
    changeType?: 'positive' | 'negative';
  }> = ({ title, value, icon, change, changeType }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              {icon}
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                {change && (
                  <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                    changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {changeType === 'positive' ? (
                      <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                    ) : (
                      <TrendingDown className="self-center flex-shrink-0 h-4 w-4" />
                    )}
                    <span className="sr-only">{changeType === 'positive' ? 'Increased' : 'Decreased'} by</span>
                    {change}
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Bem-vindo de volta, {user?.name}! Aqui está um resumo das suas atividades.
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(isAdmin || isMarketing) && (
          <>
            <StatCard
              title="Total de Posts"
              value={stats.totalPosts}
              icon={<Instagram className="h-5 w-5 text-primary-600" />}
              change="12%"
              changeType="positive"
            />
            <StatCard
              title="Engajamento Total"
              value={stats.totalEngagement.toLocaleString()}
              icon={<Heart className="h-5 w-5 text-primary-600" />}
              change="8%"
              changeType="positive"
            />
            <StatCard
              title="Posts Agendados"
              value={stats.scheduledPosts}
              icon={<Calendar className="h-5 w-5 text-primary-600" />}
            />
          </>
        )}

        {(isAdmin || isFinance) && (
          <>
            <StatCard
              title="Receita Total"
              value={`R$ ${stats.totalRevenue.toLocaleString()}`}
              icon={<TrendingUp className="h-5 w-5 text-green-600" />}
              change="15%"
              changeType="positive"
            />
            <StatCard
              title="Despesas Totais"
              value={`R$ ${stats.totalExpenses.toLocaleString()}`}
              icon={<TrendingDown className="h-5 w-5 text-red-600" />}
              change="5%"
              changeType="negative"
            />
          </>
        )}

        {isAdmin && (
          <StatCard
            title="Usuários Ativos"
            value={stats.activeUsers}
            icon={<Users className="h-5 w-5 text-primary-600" />}
            change="3%"
            changeType="positive"
          />
        )}
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(isAdmin || isMarketing) && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Engajamento por Mês</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockData.posts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="engagement" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {(isAdmin || isFinance) && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Receita vs Despesas</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {(isAdmin || isMarketing) && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Distribuição por Plataforma</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={mockData.platformData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {mockData.platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Atividades recentes */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Atividades Recentes
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Instagram className="h-4 w-4 text-green-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  Novo post publicado no Instagram
                </p>
                <p className="text-sm text-gray-500">Há 2 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  Nova transação registrada
                </p>
                <p className="text-sm text-gray-500">Há 4 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-purple-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  Post agendado para amanhã
                </p>
                <p className="text-sm text-gray-500">Há 6 horas</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 