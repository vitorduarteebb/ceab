import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Instagram, 
  Facebook, 
  Settings, 
  LogOut,
  ChevronDown
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  {
    label: 'Dashboard',
    icon: <Home className="h-5 w-5" />,
    href: '/dashboard',
    roles: [UserRole.ADMIN, UserRole.MARKETING, UserRole.FINANCE],
  },
  {
    label: 'Marketing',
    icon: <Instagram className="h-5 w-5" />,
    href: '/marketing',
    roles: [UserRole.ADMIN, UserRole.MARKETING],
  },
  {
    label: 'Financeiro',
    icon: <DollarSign className="h-5 w-5" />,
    href: '/finance',
    roles: [UserRole.ADMIN, UserRole.FINANCE],
  },
  {
    label: 'Usuários',
    icon: <Users className="h-5 w-5" />,
    href: '/users',
    roles: [UserRole.ADMIN],
  },
  {
    label: 'Relatórios',
    icon: <TrendingUp className="h-5 w-5" />,
    href: '/reports',
    roles: [UserRole.ADMIN, UserRole.FINANCE],
  },
  {
    label: 'Configurações',
    icon: <Settings className="h-5 w-5" />,
    href: '/settings',
    roles: [UserRole.ADMIN],
  },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { user, logout } = useAuth();

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user?.role || UserRole.MARKETING)
  );

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Sidebar para desktop */}
      {!isMobile && (
        <div style={{
          display: 'flex',
          width: '16rem',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 40
        }}>
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            backgroundColor: 'white',
            borderRight: '1px solid #e2e8f0',
            boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              paddingTop: '1.25rem',
              paddingBottom: '1rem',
              overflowY: 'auto'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
                padding: '0 1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#0ea5e9',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '1.25rem', color: 'white' }}>✈️</span>
                  </div>
                  <h1 style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    color: '#0ea5e9'
                  }}>
                    CEAB Admin
                  </h1>
                </div>
              </div>
              <nav style={{
                marginTop: '1.25rem',
                flex: 1,
                padding: '0 0.5rem'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {filteredMenuItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        borderRadius: '0.5rem',
                        color: '#6b7280',
                        textDecoration: 'none',
                        transition: 'all 0.2s ease-in-out',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f0f9ff';
                        e.currentTarget.style.color = '#0ea5e9';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#6b7280';
                      }}
                    >
                      {item.icon}
                      <span style={{ marginLeft: '0.75rem' }}>{item.label}</span>
                    </a>
                  ))}
                </div>
              </nav>
            </div>
            <div style={{
              flexShrink: 0,
              display: 'flex',
              borderTop: '1px solid #e2e8f0',
              padding: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{
                    height: '2rem',
                    width: '2rem',
                    borderRadius: '50%',
                    backgroundColor: '#0ea5e9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white'
                    }}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div style={{ marginLeft: '0.75rem' }}>
                  <p style={{
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {user?.name}
                  </p>
                  <p style={{
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    textTransform: 'capitalize'
                  }}>
                    {user?.role}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  marginLeft: 'auto',
                  flexShrink: 0,
                  padding: '0.25rem',
                  borderRadius: '50%',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease-in-out'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ef4444';
                  e.currentTarget.style.backgroundColor = '#fef2f2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#9ca3af';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar para mobile */}
      {isMobile && sidebarOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          zIndex: 40
        }}>
          <div 
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(75, 85, 99, 0.75)'
            }} 
            onClick={() => setSidebarOpen(false)} 
          />
          <div style={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '20rem',
            width: '100%',
            backgroundColor: 'white'
          }}>
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              marginRight: '-3rem',
              paddingTop: '0.5rem'
            }}>
              <button
                type="button"
                style={{
                  marginLeft: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '2.5rem',
                  width: '2.5rem',
                  borderRadius: '50%',
                  color: 'white',
                  cursor: 'pointer'
                }}
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div style={{
              flex: 1,
              height: 0,
              paddingTop: '1.25rem',
              paddingBottom: '1rem',
              overflowY: 'auto'
            }}>
              <div style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                padding: '0 1rem'
              }}>
                <h1 style={{
                  fontSize: '1.25rem',
                  fontWeight: 'bold',
                  color: '#111827'
                }}>
                  CEAB Admin
                </h1>
              </div>
              <nav style={{
                marginTop: '1.25rem',
                padding: '0 0.5rem'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {filteredMenuItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.5rem 0.75rem',
                        fontSize: '1rem',
                        fontWeight: '500',
                        borderRadius: '0.375rem',
                        color: '#6b7280',
                        textDecoration: 'none',
                        transition: 'all 0.2s ease-in-out',
                        cursor: 'pointer'
                      }}
                      onClick={() => setSidebarOpen(false)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9fafb';
                        e.currentTarget.style.color = '#111827';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#6b7280';
                      }}
                    >
                      {item.icon}
                      <span style={{ marginLeft: '0.75rem' }}>{item.label}</span>
                    </a>
                  ))}
                </div>
              </nav>
            </div>
            <div style={{
              flexShrink: 0,
              display: 'flex',
              borderTop: '1px solid #e5e7eb',
              padding: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{
                    height: '2rem',
                    width: '2rem',
                    borderRadius: '50%',
                    backgroundColor: '#0ea5e9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white'
                    }}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div style={{ marginLeft: '0.75rem' }}>
                  <p style={{
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {user?.name}
                  </p>
                  <p style={{
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    textTransform: 'capitalize'
                  }}>
                    {user?.role}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  marginLeft: 'auto',
                  flexShrink: 0,
                  padding: '0.25rem',
                  borderRadius: '50%',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease-in-out'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#9ca3af';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo principal */}
      <div style={{
        paddingLeft: isMobile ? '0' : '16rem',
        display: 'flex',
        flexDirection: 'column',
        flex: 1
      }}>
        {/* Header mobile */}
        {isMobile && (
          <div style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            paddingLeft: '0.25rem',
            paddingTop: '0.25rem',
            backgroundColor: '#f8fafc'
          }}>
            <button
              type="button"
              style={{
                marginLeft: '-0.125rem',
                marginTop: '-0.125rem',
                height: '3rem',
                width: '3rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '0.375rem',
                color: '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out'
              }}
              onClick={() => setSidebarOpen(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#111827';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#6b7280';
              }}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        )}

        {/* Conteúdo da página */}
        <main style={{ flex: 1 }}>
          <div style={{ padding: '1.5rem 0' }}>
            <div style={{
              maxWidth: '80rem',
              margin: '0 auto',
              padding: isMobile ? '0 1rem' : '0 2rem'
            }}>
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}; 