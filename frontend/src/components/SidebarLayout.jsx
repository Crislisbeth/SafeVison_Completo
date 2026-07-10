import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const SidebarLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const userRole = sessionStorage.getItem('userRole') || 'public';
  const userEmail = sessionStorage.getItem('userEmail') || 'Usuario';
  const [adminOpen, setAdminOpen] = useState(
    ['/admin', '/users-admin'].includes(location.pathname)
  );
  const [isExpanded, setIsExpanded] = useState(true);

  const publicNav = [
    { path: '/live', icon: 'fas fa-video', label: 'Cámaras en Vivo' },
    { path: '/upload', icon: 'fas fa-upload', label: 'Análisis Manual' },
  ];

  const adminSubNav = [
    { path: '/admin', icon: 'fas fa-chart-bar', label: 'Estadísticas' },
    { path: '/users-admin', icon: 'fas fa-users-cog', label: 'Usuarios' },
  ];

  const adminTopNav = [
    { path: '/live', icon: 'fas fa-satellite-dish', label: 'Central de Monitoreo' },
    { path: '/upload', icon: 'fas fa-upload', label: 'Análisis Manual' },
  ];

  const navItems = userRole === 'admin' ? adminTopNav : publicNav;

  const isActive = (path) => location.pathname === path;
  const isAdminActive = adminSubNav.some(i => i.path === location.pathname);

  const handleLogout = () => {
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userEmail');
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-gris-claro overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className={`bg-guinda-oscuro text-white flex flex-col shadow-2xl z-10 shrink-0 transition-all duration-300 ${isExpanded ? 'w-64' : 'w-20'}`}>

        {/* Brand & Toggle */}
        <div className="px-4 py-5 border-b border-white/10 flex flex-col items-center">
          <div className={`flex items-center w-full ${isExpanded ? 'justify-between' : 'justify-center'} mb-3`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-dorado-principal flex items-center justify-center shadow-lg shrink-0">
                <i className="fas fa-shield-alt text-guinda-oscuro text-lg"></i>
              </div>
              {isExpanded && (
                <div className="animate-fade-in whitespace-nowrap">
                  <h1 className="text-xl font-bold tracking-wide leading-none">SafeVision</h1>
                  <p className="text-xs text-white/50 mt-0.5">Sistema de Seguridad</p>
                </div>
              )}
            </div>
            {/* Toggle Button */}
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-white/60 hover:text-white transition hidden md:block">
              <i className={`fas ${isExpanded ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
            </button>
          </div>
          
          {/* User badge */}
          <div className={`flex items-center gap-2 bg-white/10 rounded-xl mt-1 w-full ${isExpanded ? 'px-3 py-2' : 'p-2 justify-center'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${userRole === 'admin' ? 'bg-dorado-principal text-guinda-oscuro' : 'bg-guinda-principal'}`} title={userEmail}>
              {userEmail.charAt(0).toUpperCase()}
            </div>
            {isExpanded && (
              <div className="min-w-0 animate-fade-in">
                <p className="text-xs font-semibold truncate text-white/90">{userEmail.split('@')[0]}</p>
                <p className="text-xs text-dorado-principal/80 font-medium">{userRole === 'admin' ? 'Administrador' : 'Público'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-5 flex flex-col gap-1 px-3 overflow-y-auto overflow-x-hidden">

          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              title={!isExpanded ? item.label : ''}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${isExpanded ? '' : 'justify-center'} ${
                isActive(item.path)
                  ? 'bg-dorado-principal text-guinda-oscuro shadow-lg font-bold'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <i className={`${item.icon} w-5 text-center text-base shrink-0`}></i>
              {isExpanded && <span className="animate-fade-in whitespace-nowrap">{item.label}</span>}
              {isExpanded && isActive(item.path) && <i className="fas fa-circle text-[6px] ml-auto opacity-60"></i>}
            </Link>
          ))}

          {/* Admin collapsible section */}
          {userRole === 'admin' && (
            <div className="mt-2">
              <button
                onClick={() => isExpanded ? setAdminOpen(!adminOpen) : setIsExpanded(true)}
                title={!isExpanded ? 'Administración' : ''}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${isExpanded ? '' : 'justify-center'} ${
                  isAdminActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <i className="fas fa-sliders-h w-5 text-center text-base shrink-0"></i>
                {isExpanded && <span className="flex-1 text-left animate-fade-in whitespace-nowrap">Administración</span>}
                {isExpanded && <i className={`fas fa-chevron-down text-xs transition-transform duration-200 ${adminOpen ? 'rotate-180' : ''}`}></i>}
              </button>

              {/* Submenu */}
              <div className={`overflow-hidden transition-all duration-300 ${isExpanded && adminOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="ml-4 mt-1 flex flex-col gap-1 pl-3 border-l border-white/20">
                  {adminSubNav.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap ${
                        isActive(item.path)
                          ? 'bg-dorado-principal text-guinda-oscuro shadow font-bold'
                          : 'text-white/60 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <i className={`${item.icon} w-4 text-center text-sm shrink-0`}></i>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            title={!isExpanded ? 'Cerrar Sesión' : ''}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-white/60 hover:bg-rojo-error/20 hover:text-rojo-error transition-all duration-200 text-sm font-medium ${isExpanded ? '' : 'justify-center'}`}
          >
            <i className="fas fa-sign-out-alt w-5 text-center shrink-0"></i>
            {isExpanded && <span className="animate-fade-in whitespace-nowrap">Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default SidebarLayout;
