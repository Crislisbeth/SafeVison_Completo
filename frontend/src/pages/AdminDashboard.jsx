import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SidebarLayout from '../components/SidebarLayout';

const API = 'http://127.0.0.1:8000/api/admin';

// ─── Confirmation modal ───────────────────────────────────────────────────────
const ConfirmModal = ({ message, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 flex flex-col items-center gap-6">
      <i className="fas fa-exclamation-triangle text-5xl text-rojo-error"></i>
      <p className="text-center text-guinda-oscuro font-semibold text-lg">{message}</p>
      <div className="flex gap-4 w-full">
        <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-gris-borde text-gris-medio hover:bg-gris-claro transition font-medium">
          Cancelar
        </button>
        <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-rojo-error text-white hover:bg-rojo-error/80 transition font-semibold">
          Eliminar
        </button>
      </div>
    </div>
  </div>
);

// ─── Detections Tab ───────────────────────────────────────────────────────────
const DetectionsTab = () => {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDetection, setSelectedDetection] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const LIMIT = 10;

  const fetchDetections = useCallback(async (p) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/detections?page=${p}&limit=${LIMIT}`);
      setDetections(res.data.detections);
      setTotalPages(res.data.total_pages || 1);
      setTotal(res.data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDetections(page); }, [page, fetchDetections]);

  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/detections/${id}`);
      fetchDetections(page);
    } catch (e) {
      console.error(e);
    } finally {
      setConfirm(null);
    }
  };

  const pageButtons = () => {
    const pages = [];
    let start = Math.max(1, page - 2);
    let end = Math.min(totalPages, start + 4);
    if (end - start < 4) start = Math.max(1, end - 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <>
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold flex items-center gap-3 text-guinda-oscuro">
          <i className="fas fa-history text-dorado-principal"></i>
          Historial de Detecciones
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gris-medio bg-gris-claro px-3 py-1 rounded-full">{total} registros totales</span>
          <button onClick={() => fetchDetections(page)} className="bg-guinda-principal hover:bg-guinda-oscuro text-white px-4 py-2 rounded-xl transition text-sm">
            <i className="fas fa-sync-alt mr-2"></i>Actualizar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-guinda-principal">
          <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
          <p>Cargando...</p>
        </div>
      ) : detections.length === 0 ? (
        <div className="text-center py-16 text-gris-atenuado">
          <i className="fas fa-inbox text-5xl mb-4"></i>
          <p>No hay detecciones en esta página.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gris-borde text-guinda-oscuro">
                  <th className="text-left py-3 pr-3 font-bold">Usuario</th>
                  <th className="text-left py-3 pr-3 font-bold">Fecha</th>
                  <th className="text-center py-3 pr-3 font-bold">Personas</th>
                  <th className="text-center py-3 pr-3 font-bold">Mascarilla</th>
                  <th className="text-center py-3 pr-3 font-bold">Casco</th>
                  <th className="text-center py-3 pr-3 font-bold">Captura</th>
                  <th className="text-center py-3 font-bold">Acción</th>
                </tr>
              </thead>
              <tbody>
                {detections.map((det, i) => (
                  <tr key={det.id || i} className="border-b border-gris-borde hover:bg-gris-claro transition-colors">
                    <td className="py-3 pr-3 font-semibold text-guinda-principal text-sm">
                      <i className="fas fa-user-circle mr-2 text-dorado-principal"></i>
                      {det.user_email || 'Anónimo'}
                    </td>
                    <td className="py-3 pr-3 text-xs text-gris-medio whitespace-nowrap">{new Date(det.timestamp).toLocaleString()}</td>
                    <td className="py-3 pr-3 font-bold text-center">{det.total_persons}</td>
                    <td className="py-3 pr-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${det.has_mask ? 'bg-verde-exito' : 'bg-rojo-error'}`}>
                        {det.has_mask ? "SÍ" : "NO"}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${det.has_helmet ? 'bg-verde-exito' : 'bg-rojo-error'}`}>
                        {det.has_helmet ? "SÍ" : "NO"}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-center">
                      {det.image_url ? (
                        <div className="relative group w-10 h-10 mx-auto">
                          <img
                            src={`http://localhost:8000${det.image_url}`}
                            alt="Captura"
                            onClick={() => setSelectedDetection(det)}
                            className="w-10 h-10 object-cover rounded-lg border border-gris-borde cursor-pointer hover:scale-110 transition-transform"
                          />
                          <div className="hidden group-hover:block absolute bottom-full right-0 z-50 mb-2 w-56 bg-white p-2 rounded-xl shadow-2xl border border-gris-borde">
                            <img src={`http://localhost:8000${det.image_url}`} alt="Ampliada" className="w-full h-auto rounded-lg" />
                            <p className="text-center text-xs text-gris-medio mt-1">Clic para detalles</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gris-atenuado italic">—</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => setConfirm({ message: `¿Eliminar esta detección?`, onConfirm: () => handleDelete(det.id) })}
                        className="text-rojo-error hover:bg-rojo-error/10 px-3 py-1 rounded-lg transition text-sm"
                        title="Eliminar"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="mt-6 flex items-center justify-between border-t border-gris-borde pt-6">
            <p className="text-sm text-gris-medio">
              Página <strong className="text-guinda-oscuro">{page}</strong> de <strong className="text-guinda-oscuro">{totalPages}</strong>
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => goToPage(1)} disabled={page === 1} className="px-3 py-2 rounded-lg border border-gris-borde text-gris-medio disabled:opacity-30 hover:bg-gris-claro transition text-sm">
                <i className="fas fa-angle-double-left"></i>
              </button>
              <button onClick={() => goToPage(page - 1)} disabled={page === 1} className="px-3 py-2 rounded-lg border border-gris-borde text-gris-medio disabled:opacity-30 hover:bg-gris-claro transition text-sm">
                <i className="fas fa-angle-left"></i>
              </button>
              {pageButtons().map(p => (
                <button key={p} onClick={() => goToPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold transition ${page === p ? 'bg-guinda-principal text-white shadow' : 'border border-gris-borde text-gris-medio hover:bg-gris-claro'}`}>
                  {p}
                </button>
              ))}
              <button onClick={() => goToPage(page + 1)} disabled={page === totalPages} className="px-3 py-2 rounded-lg border border-gris-borde text-gris-medio disabled:opacity-30 hover:bg-gris-claro transition text-sm">
                <i className="fas fa-angle-right"></i>
              </button>
              <button onClick={() => goToPage(totalPages)} disabled={page === totalPages} className="px-3 py-2 rounded-lg border border-gris-borde text-gris-medio disabled:opacity-30 hover:bg-gris-claro transition text-sm">
                <i className="fas fa-angle-double-right"></i>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal de Detalle */}
      {selectedDetection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row">
            <div className="w-full md:w-2/3 bg-black flex items-center justify-center">
              <img src={`http://localhost:8000${selectedDetection.image_url}`} alt="Detalle" className="max-h-[80vh] w-auto object-contain" />
            </div>
            <div className="w-full md:w-1/3 p-6 flex flex-col relative">
              <button onClick={() => setSelectedDetection(null)} className="absolute top-4 right-4 text-gris-medio hover:text-rojo-error transition-colors">
                <i className="fas fa-times text-2xl"></i>
              </button>
              <h3 className="text-xl font-bold text-guinda-oscuro mb-6">Detalles de Detección</h3>
              <div className="space-y-4 flex-1">
                <div><p className="text-xs text-gris-medio">Usuario</p><p className="font-semibold text-guinda-principal"><i className="fas fa-user-circle mr-2"></i>{selectedDetection.user_email}</p></div>
                <div><p className="text-xs text-gris-medio">Fecha</p><p className="font-semibold">{new Date(selectedDetection.timestamp).toLocaleString()}</p></div>
                <div><p className="text-xs text-gris-medio">Personas</p><p className="font-semibold">{selectedDetection.total_persons}</p></div>
                <div className="pt-4 border-t border-gris-borde space-y-3">
                  <div className="flex justify-between"><span className="text-gris-medio">Mascarilla:</span><span className={`px-2 py-0.5 rounded-full text-xs font-bold text-white ${selectedDetection.has_mask ? 'bg-verde-exito' : 'bg-rojo-error'}`}>{selectedDetection.has_mask ? "SÍ" : "NO"}</span></div>
                  <div className="flex justify-between"><span className="text-gris-medio">Casco:</span><span className={`px-2 py-0.5 rounded-full text-xs font-bold text-white ${selectedDetection.has_helmet ? 'bg-verde-exito' : 'bg-rojo-error'}`}>{selectedDetection.has_helmet ? "SÍ" : "NO"}</span></div>
                </div>
                {selectedDetection.detections?.length > 0 && (
                  <div className="pt-4 border-t border-gris-borde">
                    <p className="text-xs text-gris-medio mb-2">Clases Detectadas:</p>
                    <ul className="text-sm space-y-1">
                      {selectedDetection.detections.map((d, i) => (
                        <li key={i} className="flex justify-between bg-gris-claro p-2 rounded">
                          <span className="font-medium text-guinda-oscuro">{d.class}</span>
                          <span className="text-dorado-principal">{(d.confidence * 100).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <button onClick={() => setSelectedDetection(null)} className="mt-6 w-full bg-guinda-principal hover:bg-guinda-oscuro text-white py-3 rounded-xl font-semibold transition">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ─── Users Tab ────────────────────────────────────────────────────────────────
const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);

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
      await axios.delete(`${API}/detections/by-user/${encodeURIComponent(email)}`);
      fetchUsers();
    } catch (e) {
      console.error(e);
    } finally {
      setConfirm(null);
    }
  };

  return (
    <>
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold flex items-center gap-3 text-guinda-oscuro">
          <i className="fas fa-users text-dorado-principal"></i>
          Gestión de Usuarios
        </h2>
        <button onClick={fetchUsers} className="bg-guinda-principal hover:bg-guinda-oscuro text-white px-4 py-2 rounded-xl transition text-sm">
          <i className="fas fa-sync-alt mr-2"></i>Actualizar
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-guinda-principal">
          <i className="fas fa-spinner fa-spin text-4xl mb-4"></i><p>Cargando...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 text-gris-atenuado">
          <i className="fas fa-user-slash text-5xl mb-4"></i><p>No hay usuarios registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {users.map((user, i) => (
            <div key={i} className="bg-gris-claro border border-gris-borde rounded-2xl p-6 flex flex-col gap-4 hover:shadow-md transition">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-guinda-principal/10 flex items-center justify-center text-guinda-principal text-2xl">
                  <i className="fas fa-user-circle"></i>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-guinda-oscuro text-sm truncate" title={user.email}>{user.email}</p>
                  <p className="text-xs text-gris-medio">Último acceso: {new Date(user.last_seen).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex justify-between text-sm">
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

              {/* Barra de cumplimiento */}
              <div>
                <div className="flex justify-between text-xs text-gris-medio mb-1">
                  <span>Cumplimiento</span>
                  <span>{user.total_detections > 0 ? Math.round(((user.total_detections - user.infractions) / user.total_detections) * 100) : 0}%</span>
                </div>
                <div className="h-2 bg-gris-borde rounded-full overflow-hidden">
                  <div
                    className="h-full bg-verde-exito rounded-full"
                    style={{ width: user.total_detections > 0 ? `${Math.round(((user.total_detections - user.infractions) / user.total_detections) * 100)}%` : '0%' }}
                  ></div>
                </div>
              </div>

              <button
                onClick={() => setConfirm({ message: `¿Eliminar todos los registros de "${user.email}"? Esta acción no se puede deshacer.`, onConfirm: () => handleDeleteUser(user.email) })}
                className="mt-2 w-full py-2 rounded-xl border border-rojo-error text-rojo-error hover:bg-rojo-error hover:text-white transition text-sm font-medium flex items-center justify-center gap-2"
              >
                <i className="fas fa-trash-alt"></i>
                Eliminar Historial
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ─── Main AdminDashboard ──────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [activeTab, setActiveTab] = useState('detections');

  useEffect(() => {
    axios.get(`${API}/stats`).then(r => setStats(r.data)).catch(console.error);
  }, []);

  return (
    <SidebarLayout>
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-guinda-oscuro mb-8">Panel de Administración</h2>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: 'fas fa-chart-bar', color: 'text-guinda-principal', value: stats.total_detections || 0, label: 'Detecciones Totales' },
            { icon: 'fas fa-mask', color: 'text-verde-exito', value: stats.with_mask || 0, label: 'Con Mascarilla' },
            { icon: 'fas fa-hard-hat', color: 'text-dorado-principal', value: stats.with_helmet || 0, label: 'Con Casco' },
          ].map((s, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow border border-gris-borde flex items-center gap-5">
              <i className={`${s.icon} text-4xl ${s.color}`}></i>
              <div>
                <p className="text-4xl font-bold text-guinda-oscuro">{s.value}</p>
                <p className="text-gray-500 text-sm">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-xl border border-gris-borde overflow-hidden">
          <div className="flex border-b border-gris-borde">
            {[
              { key: 'detections', icon: 'fas fa-history', label: 'Historial de Detecciones' },
              { key: 'users', icon: 'fas fa-users', label: 'Gestión de Usuarios' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all border-b-2 ${
                  activeTab === tab.key
                    ? 'border-guinda-principal text-guinda-principal bg-guinda-principal/5'
                    : 'border-transparent text-gris-medio hover:text-guinda-oscuro hover:bg-gris-claro'
                }`}
              >
                <i className={tab.icon}></i>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {activeTab === 'detections' ? <DetectionsTab /> : <UsersTab />}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default AdminDashboard;