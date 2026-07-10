import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // sessionStorage es por pestaña, no se comparte entre pestañas
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userEmail');
    sessionStorage.setItem('userEmail', email);
    if (email === "admin@safevision.com") {
      sessionStorage.setItem('userRole', 'admin');
      navigate('/admin');
    } else {
      sessionStorage.setItem('userRole', 'public');
      navigate('/live');
    }
  };

  return (
    <div className="min-h-screen bg-gris-claro flex items-center justify-center">
      <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md relative overflow-hidden">
        
        {/* Logo and Header */}
        <div className="text-center mb-8">
            <i className="fas fa-shield-alt text-5xl text-guinda-principal"></i>
            <h1 className="text-4xl font-bold text-guinda-principal">SafeVision</h1>
        </div>

        <h2 className="text-2xl font-semibold text-center mb-8 text-guinda-oscuro">Iniciar Sesión</h2>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-guinda-principal"
              placeholder="ejemplo@safevision.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-guinda-principal"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-guinda-principal hover:bg-guinda-oscuro text-white py-4 rounded-xl font-semibold text-lg transition"
          >
            Ingresar
          </button>
        </form>

        <div className="text-center text-sm text-gray-500 mt-6 flex flex-col gap-1">
          <p><strong>Admin Demo:</strong> admin@safevision.com</p>
          <p><strong>Usuario Público:</strong> cualquier otro correo</p>
        </div>
      </div>
    </div>
  );
}

export default Login;