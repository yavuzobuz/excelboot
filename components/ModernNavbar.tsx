import React, { useState, useEffect } from 'react';

// Basit Icon Components
const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9,22 9,12 15,12 15,22"/>
  </svg>
);

const SparklesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/>
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const AdminIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6,9 12,15 18,9"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const XIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const ExcelLogo = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="1.5">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
);

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16,17 21,12 16,7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const LoginIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
    <polyline points="10,17 15,12 10,7"/>
    <line x1="15" y1="12" x2="3" y2="12"/>
  </svg>
);

// NavButton Component
interface NavButtonProps {
  onClick: () => void;
  isActive: boolean;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ onClick, isActive, icon, label }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-3 py-2 rounded-md font-medium text-sm 
      transition-colors duration-150
      ${isActive 
        ? 'bg-emerald-600 text-white' 
        : 'text-slate-600 hover:text-emerald-600 hover:bg-slate-100'
      }
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// IconButton Component
interface IconButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  tooltip: string;
  variant?: 'ghost' | 'solid';
}

const IconButton: React.FC<IconButtonProps> = ({ onClick, icon, tooltip, variant = 'ghost' }) => (
  <button
    onClick={onClick}
    title={tooltip}
    className={`
      relative p-2 rounded-lg transition-all duration-200 group icon-button
      ${variant === 'ghost' 
        ? 'text-slate-600 hover:text-emerald-600 hover:bg-emerald-50' 
        : 'bg-emerald-600 text-white hover:bg-emerald-700'
      }
    `}
  >
    {icon}
    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
      <div className="bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
        {tooltip}
      </div>
    </div>
  </button>
);

// Main ModernNavbar Component
interface ModernNavbarProps {
  currentView: 'landing' | 'about' | 'faq' | 'pricing' | 'login' | 'register' | 'profile' | 'settings' | 'app' | 'admin' | 'excel-guide' | 'admin-login';
  onViewChange: (view: 'landing' | 'about' | 'faq' | 'pricing' | 'login' | 'register' | 'profile' | 'settings' | 'app' | 'admin' | 'excel-guide' | 'admin-login') => void;
  onOpenShortcuts: () => void;
  onOpenHelp: () => void;
  isAuthenticated?: boolean;
  user?: { fullName: string; profileImage?: string; role?: 'user' | 'admin' | 'super_admin'; isAdmin?: boolean } | null;
  onLogout?: () => void;
}

export const ModernNavbar: React.FC<ModernNavbarProps> = ({
  currentView,
  onViewChange,
  onOpenShortcuts,
  onOpenHelp,
  isAuthenticated = false,
  user = null,
  onLogout = () => {}
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when view changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [currentView]);

  return (
    <>
      <header className={`
        sticky top-0 z-30 transition-all duration-300
        ${isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-200/60'
          : 'bg-white/80 backdrop-blur-sm border-b border-slate-200/40'
        }
      `}>
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 lg:h-16">
            
            {/* Logo and Brand - Enhanced */}
            <div className="flex items-center gap-3 lg:gap-4">
              <div className="group">
                <div className="
                  flex-shrink-0 bg-gradient-to-br from-emerald-100 to-emerald-50
                  text-emerald-600 p-2 lg:p-2.5 rounded-xl shadow-sm
                  group-hover:shadow-md group-hover:scale-105 transition-all duration-200
                  ring-1 ring-emerald-200/50
                ">
                  <ExcelLogo />
                </div>
              </div>
              
              <div className="hidden sm:block">
                <h1 className="
                  text-xl lg:text-2xl font-bold bg-gradient-to-r 
                  from-slate-800 to-slate-600 bg-clip-text text-transparent
                  hover:from-emerald-700 hover:to-emerald-600 transition-all duration-300
                  font-['Poppins',_'Inter',_sans-serif] antialiased
                ">
                  <span className="
                    text-emerald-600 font-['JetBrains_Mono',_monospace] bg-emerald-50 px-3 py-1.5 rounded-lg 
                    border border-emerald-200 shadow-md text-base
                    hover:bg-emerald-100 transition-colors duration-200
                    before:content-['='] before:text-emerald-700 before:font-bold
                  ">ExcelBot AI:</span> 
                </h1>
                <p className="text-xs text-slate-600 font-bold mt-1.5 drop-shadow-md text-shadow-lg font-['Inter',_sans-serif] tracking-wide antialiased">
                  AI-Powered Formül & Makro Desteği
                </p>
              </div>
              
              {/* Mobile short title */}
              <div className="sm:hidden">
                <h1 className="text-lg font-bold text-slate-800 font-['Poppins',_'Inter',_sans-serif] antialiased"><span className="text-emerald-600 font-['JetBrains_Mono',_monospace]">ExcelBot</span> AI</h1>
                <p className="text-xs text-slate-500 font-['Inter',_sans-serif] tracking-wide antialiased">Formül Yardımcısı</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              <NavButton
                onClick={() => onViewChange('landing')}
                isActive={currentView === 'landing'}
                icon={<HomeIcon />}
                label="Ana Sayfa"
              />
              
              <NavButton
                onClick={() => onViewChange('about')}
                isActive={currentView === 'about'}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                label="Hakkında"
              />
              
              <NavButton
                onClick={() => onViewChange('faq')}
                isActive={currentView === 'faq'}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                label="SSS"
              />
              
              
              {/* Admin paneli butonu - sadece admin kullanıcılar için */}
              {isAuthenticated && user && (user.isAdmin || user.role === 'admin' || user.role === 'super_admin') && (
                <NavButton
                  onClick={() => onViewChange('admin')}
                  isActive={currentView === 'admin'}
                  icon={<AdminIcon />}
                  label="Admin Panel"
                />
              )}
              
              {/* Yardımcı butonlar - sadece giriş yapıldığında görünür */}
              {isAuthenticated && (
                <>
                  <div className="w-px h-6 bg-slate-200 mx-2" />
                  <IconButton
                    onClick={onOpenShortcuts}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>}
                    tooltip="Klavye Kısa Yolları"
                  />
                  <IconButton
                    onClick={onOpenHelp}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                    tooltip="Excel Yardım Merkezi"
                  />
                </>
              )}
              
              <div className="w-px h-6 bg-slate-200 mx-2" />
              
              {/* Authentication Section */}
              <div className="ml-4 flex items-center gap-3">
                {isAuthenticated && user ? (
                  <>
                    {/* User dropdown menu */}
                    <div className="relative">
                      <button
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 hover:bg-emerald-50 transition-colors"
                      >
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                          {user.profileImage ? (
                            <img src={user.profileImage} alt={user.fullName} className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <span className="text-sm font-medium text-emerald-600">
                              {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className="font-medium hidden xl:inline">{user.fullName}</span>
                        <ChevronDownIcon />
                      </button>
                      
                      {isUserMenuOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                          <button
                            onClick={() => {
                              onViewChange('profile');
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-emerald-50 transition-colors text-left"
                          >
                            <UserIcon />
                            <span>Profil</span>
                          </button>
                          <button
                            onClick={() => {
                              onViewChange('settings');
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-emerald-50 transition-colors text-left"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Ayarlar</span>
                          </button>
                          <button
                            onClick={() => {
                              onLogout();
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors text-left"
                          >
                            <LogoutIcon />
                            <span>Çıkış Yap</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onViewChange('login')}
                      className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased"
                    >
                      <LoginIcon />
                      <span>Giriş</span>
                    </button>
                    <button
                      onClick={() => onViewChange('register')}
                      className="navbar-register-button text-white px-4 py-2 rounded-lg font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105 active:scale-95 antialiased focus:outline-none"
                    >
                      Kayıt Ol
                    </button>
                  </div>
                )}
              </div>
            </nav>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            >
              {isMenuOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/40 bg-white/95 backdrop-blur-md">
            <div className="max-w-screen-2xl mx-auto px-4 py-4 space-y-2">
              <button
                onClick={() => onViewChange('landing')}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                  ${currentView === 'landing'
                    ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                  }
                `}
              >
                <HomeIcon />
                <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Ana Sayfa</span>
              </button>
              
              <button
                onClick={() => onViewChange('about')}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                  ${currentView === 'about'
                    ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                  }
                `}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Hakkında</span>
              </button>
              
              <button
                onClick={() => onViewChange('faq')}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                  ${currentView === 'faq'
                    ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                  }
                `}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">SSS</span>
              </button>
              
              
              {/* Admin paneli butonu - sadece admin kullanıcılar için */}
              {isAuthenticated && user && (user.isAdmin || user.role === 'admin' || user.role === 'super_admin') && (
                <button
                  onClick={() => onViewChange('admin')}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                    ${currentView === 'admin'
                      ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                    }
                  `}
                >
                  <AdminIcon />
                  <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Admin Panel</span>
                </button>
              )}
              
              {/* Yardımcı butonlar - sadece giriş yapıldığında görünür */}
              {isAuthenticated && (
                <>
                  <div className="border-t border-slate-200 my-3"></div>
                  
                  <button
                    onClick={() => {
                      onOpenShortcuts();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-200"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                      <line x1="8" y1="21" x2="16" y2="21"/>
                      <line x1="12" y1="17" x2="12" y2="21"/>
                    </svg>
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Klavye Kısa Yolları</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      onOpenHelp();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-200"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                      <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Excel Yardım Merkezi</span>
                  </button>
                </>
              )}
              
              {/* Mobile Authentication */}
              {isAuthenticated && user ? (
                <div className="border-t border-slate-200 pt-3 mt-3">
                  <div className="flex items-center gap-3 px-4 py-2 mb-2">
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                      {user.profileImage ? (
                        <img src={user.profileImage} alt={user.fullName} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <span className="text-sm font-medium text-emerald-600">
                          {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{user.fullName}</p>
                      <p className="text-sm text-slate-600">Hoş geldiniz</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onViewChange('profile')}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                      ${currentView === 'profile'
                        ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                      }
                    `}
                  >
                    <UserIcon />
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Profil</span>
                  </button>
                  
                  <button
                    onClick={() => onViewChange('settings')}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200
                      ${currentView === 'settings'
                        ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                      }
                    `}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Ayarlar</span>
                  </button>
                  
                  
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-all duration-200"
                  >
                    <LogoutIcon />
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Çıkış Yap</span>
                  </button>
                </div>
              ) : (
                <div className="border-t border-slate-200 pt-3 mt-3 space-y-2">
                  <button
                    onClick={() => onViewChange('login')}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-200"
                  >
                    <LoginIcon />
                    <span className="font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide antialiased">Giriş Yap</span>
                  </button>
                  
                  <button
                    onClick={() => onViewChange('register')}
                    className="w-full navbar-register-button text-white px-4 py-3 rounded-lg font-semibold font-['Inter',_'Poppins',_sans-serif] tracking-wide transition-all duration-200 shadow-sm hover:shadow-md antialiased focus:outline-none"
                  >
                    Kayıt Ol
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default ModernNavbar;