import React, { useState, useEffect, useRef } from 'react';

const AdminLiveDashboard = () => {
  const [activeFeeds, setActiveFeeds] = useState({});
  const wsRef = useRef(null);

  useEffect(() => {
    // Connect to the Admin WebSocket
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `ws://localhost:8000/api/stream/admin_ws`;
    
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log("Conectado a la Central de Transmisión");
    };

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // data contiene: camera_id, user_email, annotated_b64, detections, etc.
        if (data.annotated_b64) {
          const feedKey = `${data.user_email}_${data.camera_id}`;
          setActiveFeeds(prev => ({
            ...prev,
            [feedKey]: {
              ...data,
              lastUpdate: Date.now()
            }
          }));
        }
      } catch (err) {
        console.error("Error parseando datos del servidor", err);
      }
    };

    wsRef.current.onerror = (err) => {
      console.error("Error en WebSocket de admin:", err);
    };

    const cleanupInterval = setInterval(() => {
      // Remove stale feeds (no update for 5 seconds)
      const now = Date.now();
      setActiveFeeds(prev => {
        const updated = { ...prev };
        let changed = false;
        for (const key in updated) {
          if (now - updated[key].lastUpdate > 5000) {
            delete updated[key];
            changed = true;
          }
        }
        return changed ? updated : prev;
      });
    }, 2000);

    return () => {
      clearInterval(cleanupInterval);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const feedsList = Object.values(activeFeeds);

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-guinda-oscuro mb-2 flex items-center gap-3">
          <i className="fas fa-satellite-dish text-dorado-principal"></i>
          Central de Monitoreo
        </h2>
        <p className="text-gris-medio">
          Viendo transmisiones en vivo de todos los usuarios conectados en tiempo real.
        </p>
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-xl border border-gris-borde p-8">
        {feedsList.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gris-atenuado space-y-4">
            <div className="relative">
              <i className="fas fa-video-slash text-6xl"></i>
              <div className="absolute top-0 right-0 w-4 h-4 bg-rojo-error rounded-full animate-ping"></div>
            </div>
            <p className="text-xl font-medium">Ningún usuario está transmitiendo en este momento</p>
            <p className="text-sm">Las cámaras aparecerán aquí automáticamente cuando los usuarios se conecten.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {feedsList.map((feed, idx) => (
              <div key={idx} className="bg-black rounded-2xl overflow-hidden relative shadow-lg group border-2 border-transparent hover:border-dorado-principal transition-all">
                {/* Cabecera del video */}
                <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/80 to-transparent z-10 flex justify-between items-start">
                  <div className="flex items-center gap-2 text-white">
                    <i className="fas fa-user-circle text-dorado-principal"></i>
                    <span className="font-medium text-sm drop-shadow-md">{feed.user_email}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-rojo-error/90 px-2 py-1 rounded-md">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="text-xs font-bold text-white tracking-widest">LIVE</span>
                  </div>
                </div>

                {/* Video / Imagen */}
                <img 
                  src={`data:image/jpeg;base64,${feed.annotated_b64}`} 
                  alt="Transmisión en vivo" 
                  className="w-full aspect-video object-cover"
                />

                {/* Alertas sobre el video */}
                {(feed.total_persons > 0 && (!feed.has_mask || !feed.has_helmet)) && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-rojo-error/90 to-transparent z-10 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-white font-bold">
                      <i className="fas fa-exclamation-triangle text-dorado-principal"></i>
                      <span>Infracción Detectada</span>
                    </div>
                    <div className="flex gap-4 text-xs font-medium text-white/90">
                      {!feed.has_mask && <span>• Sin Mascarilla</span>}
                      {!feed.has_helmet && <span>• Sin Casco</span>}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLiveDashboard;
