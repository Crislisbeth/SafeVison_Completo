import React, { useState, useEffect } from 'react';
import LiveCamera from '../components/LiveCamera';

const LiveDashboard = () => {
  const [devices, setDevices] = useState([]);
  
  // Estado para los 4 slots de cámaras (almacena el deviceId seleccionado o vacío)
  const [cameraSlots, setCameraSlots] = useState([
    { id: '1', deviceId: '', active: true, title: "Cámara Principal" },
    { id: '2', deviceId: '', active: false, title: "Cámara Secundaria" },
    { id: '3', deviceId: '', active: false, title: "Cámara 3" },
    { id: '4', deviceId: '', active: false, title: "Cámara 4" },
  ]);

  useEffect(() => {
    const getDevices = async () => {
      try {
        // Solicitar permiso primero para que aparezcan las etiquetas (labels) de las cámaras
        await navigator.mediaDevices.getUserMedia({ video: true });
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
        
        // Asignar automáticamente la primera cámara al primer slot si hay alguna
        if (videoDevices.length > 0) {
          setCameraSlots(slots => {
            const newSlots = [...slots];
            newSlots[0].deviceId = videoDevices[0].deviceId;
            return newSlots;
          });
        }
      } catch (err) {
        console.error("No se pudo obtener la lista de cámaras:", err);
      }
    };
    getDevices();
  }, []);

  const handleDeviceChange = (slotIndex, newDeviceId) => {
    const newSlots = [...cameraSlots];
    newSlots[slotIndex].deviceId = newDeviceId;
    setCameraSlots(newSlots);
  };

  const toggleSlot = (slotIndex) => {
    const newSlots = [...cameraSlots];
    newSlots[slotIndex].active = !newSlots[slotIndex].active;
    setCameraSlots(newSlots);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-guinda-oscuro">Monitoreo en Vivo (Multi-Cámara)</h2>
        <div className="flex gap-2">
          {cameraSlots.map((slot, index) => (
            <button 
              key={slot.id}
              onClick={() => toggleSlot(index)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${slot.active ? 'bg-guinda-principal text-white' : 'bg-white text-gris-medio border border-gris-borde'}`}
            >
              Activar Cám {index + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {cameraSlots.map((slot, index) => (
          slot.active && (
            <div key={slot.id} className="flex flex-col gap-3">
              {/* Selector de Dispositivo */}
              <select 
                className="w-full p-3 rounded-xl border border-gris-borde bg-white text-guinda-oscuro shadow-sm focus:outline-none focus:border-dorado-principal"
                value={slot.deviceId}
                onChange={(e) => handleDeviceChange(index, e.target.value)}
              >
                <option value="">Selecciona una cámara...</option>
                {devices.map((device, i) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Cámara Desconocida ${i + 1}`}
                  </option>
                ))}
              </select>
              
              {/* Renderizar componente LiveCamera */}
              {slot.deviceId ? (
                <LiveCamera 
                  cameraId={slot.id} 
                  deviceId={slot.deviceId} 
                  title={slot.title} 
                />
              ) : (
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-gris-borde h-96 flex flex-col items-center justify-center text-gris-atenuado">
                  <i className="fas fa-video-slash text-5xl mb-4"></i>
                  <p>Selecciona una cámara de la lista superior</p>
                </div>
              )}
            </div>
          )
        ))}
      </div>
    </div>
  );
};

export default LiveDashboard;
