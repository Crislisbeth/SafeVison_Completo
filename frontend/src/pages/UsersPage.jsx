import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api/admin';

const ConfirmModal = ({ message, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 flex flex-col items-center gap-6">
      <div className="w-20 h-20 rounded-full bg-rojo-error/10 flex items-center justify-center">
        <i className="fas fa-exclamation-triangle text-4xl text-rojo-error"></i>
      </div>
      <p className="text-center text-guinda-oscuro font-semibold text-lg leading-relaxed">{message}</p>
      <p className="text-center text-sm text-gris-medio">Esta acción no se puede deshacer.</p>
      <div className="flex gap-4 w-full">
        <button onClick={onCancel} className="flex-1 py-3 rounded-xl border-2 border-gris-borde text-gris-medio hover:bg-gris-claro transition font-medium">
          Cancelar
        </button>
        <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-rojo-error text-white hover:bg-red-700 transition font-semibold shadow-md">
          <i className="fas fa-trash mr-2"></i>Eliminar
        </button>
      </div>
    </div>
  </div>
);

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/users`);
      setUsers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDeleteUser = async (email) => {
    try {
      // email goes as a query param to handle @ and other special chars correctly
      const res = await axios.delete(`${API}/detections/by-user`, { params: { email } });
      showToast(`Se eliminaron ${res.data.deleted_count} registros de ${email}`);
      fetchUsers();
    } catch (e) {
      showToast('Error al eliminar los registros.', 'error');
      console.error(e);
    } finally {
      setConfirm(null);
    }
  };

  const compliance = (user) =>
    user.total_detections > 0
      ? Math.round(((user.total_detections - user.infractions) / user.total_detections) * 100)
      : 100;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl text-white font-medium animate-fade-in ${toast.type === 'success' ? 'bg-verde-exito' : 'bg-rojo-error'}`}>
          <i className={`fas ${toast.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          {toast.msg}
        </div>
      )}

      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-guinda-oscuro flex items-center gap-3">
            <i className="fas fa-users-cog text-dorado-principal"></i>
            Gestión de Usuarios
          </h2>
          <p className="text-gris-medio mt-1">Administra los registros de actividad por usuario</p>
        </div>
        <button onClick={fetchUsers} className="bg-guinda-principal hover:bg-guinda-oscuro text-white px-5 py-2.5 rounded-xl transition shadow font-medium">
          <i className="fas fa-sync-alt mr-2"></i>Actualizar
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: 'fas fa-users', label: 'Total Usuarios', value: users.length, color: 'text-guinda-principal' },
          { icon: 'fas fa-exclamation-triangle', label: 'Con Infracciones', value: users.filter(u => u.infractions > 0).length, color: 'text-rojo-error' },
          { icon: 'fas fa-check-circle', label: 'Sin Infracciones', value: users.filter(u => u.infractions === 0).length, color: 'text-verde-exito' },
          { icon: 'fas fa-database', label: 'Total Registros', value: users.reduce((s, u) => s + u.total_detections, 0), color: 'text-dorado-principal' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow border border-gris-borde flex items-center gap-4">
            <i className={`${s.icon} text-3xl ${s.color}`}></i>
            <div>
              <p className="text-2xl font-bold text-guinda-oscuro">{s.value}</p>
              <p className="text-xs text-gris-medio">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Users Grid */}
      {loading ? (
        <div className="text-center py-20 text-guinda-principal">
          <i className="fas fa-spinner fa-spin text-5xl mb-4"></i>
          <p className="text-lg">Cargando usuarios...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 text-gris-atenuado">
          <i className="fas fa-user-slash text-6xl mb-4"></i>
          <p className="text-xl font-medium">No hay usuarios registrados aún.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {users.map((user, i) => {
            const pct = compliance(user);
            const hasInfraction = user.infractions > 0;
            return (
              <div key={i} className={`bg-white rounded-2xl border-2 shadow-md hover:shadow-xl transition-all overflow-hidden ${hasInfraction ? 'border-rojo-error/30' : 'border-verde-exito/30'}`}>
                {/* Card Header */}
                <div className={`px-6 pt-6 pb-4 ${hasInfraction ? 'bg-rojo-error/5' : 'bg-verde-exito/5'}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow ${hasInfraction ? 'bg-rojo-error' : 'bg-verde-exito'}`}>
                      {(user.email || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-guinda-oscuro text-sm truncate" title={user.email}>{user.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold text-white ${hasInfraction ? 'bg-rojo-error' : 'bg-verde-exito'}`}>
                          {hasInfraction ? 'Con Infracciones' : 'Cumple Normas'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="px-6 py-4">
                  <div className="flex justify-between mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-guinda-oscuro">{user.total_detections}</p>
                      <p className="text-xs text-gris-medio">Detecciones</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-rojo-error">{user.infractions}</p>
                      <p className="text-xs text-gris-medio">Infracciones</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-verde-exito">{user.total_detections - user.infractions}</p>
                      <p className="text-xs text-gris-medio">Cumplimientos</p>
                    </div>
                  </div>

                  {/* Compliance bar */}
                  <div className="mb-1 flex justify-between text-xs text-gris-medio">
                    <span>Nivel de cumplimiento</span>
                    <span className={`font-bold ${pct >= 80 ? 'text-verde-exito' : pct >= 50 ? 'text-dorado-principal' : 'text-rojo-error'}`}>{pct}%</span>
                  </div>
                  <div className="h-2.5 bg-gris-borde rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pct >= 80 ? 'bg-verde-exito' : pct >= 50 ? 'bg-dorado-principal' : 'bg-rojo-error'}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>

                  <p className="text-xs text-gris-medio mt-3">
                    <i className="far fa-clock mr-1"></i>
                    Último acceso: {new Date(user.last_seen).toLocaleString()}
                  </p>
                </div>

                {/* Action */}
                <div className="px-6 pb-5">
                  <button
                    onClick={() => setConfirm({
                      message: `¿Eliminar todos los ${user.total_detections} registros de "${user.email}"?`,
                      onConfirm: () => handleDeleteUser(user.email)
                    })}
                    className="w-full py-2.5 rounded-xl border-2 border-rojo-error text-rojo-error hover:bg-rojo-error hover:text-white transition font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-trash-alt"></i>
                    Eliminar Historial Completo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UsersPage;
