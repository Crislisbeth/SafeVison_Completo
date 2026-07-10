import React, { useRef, useEffect, useState } from 'react';

const LiveCamera = ({ cameraId = "1", deviceId = null, title = "Cámara" }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [stats, setStats] = useState({ persons: 0, hasMask: false, hasHelmet: false });
  
  const wsRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Inicializar WebSocket
    const userEmail = sessionStorage.getItem('userEmail') || 'Anónimo';
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `ws://localhost:8000/api/stream/ws/${cameraId}?user_email=${encodeURIComponent(userEmail)}`;
    
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => setIsConnected(true);
    wsRef.current.onclose = () => setIsConnected(false);
    
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data && !data.error) {
        setStats({
          persons: data.total_persons,
          hasMask: data.has_mask,
          hasHelmet: data.has_helmet
        });
        drawDetections(data.detections);
      }
    };

    // Iniciar cámara web con el deviceId si se provee
    const constraints = {
      video: deviceId ? { deviceId: { exact: deviceId } } : true
    };

    navigator.mediaDevices.getUserMedia(constraints)
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        console.error(`Error accediendo a la cámara ${title}:`, err);
        setIsConnected(false);
      });

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraId]);

  const sendFrame = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN && videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      // Dibujar video actual en el canvas oculto para extraer Base64
      context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      const frameData = canvasRef.current.toDataURL('image/jpeg', 0.7);
      wsRef.current.send(frameData);
    }
  };

  const drawDetections = (detections) => {
    // Si quisieras dibujar las cajas (bboxes) sobre el video en tiempo real, lo harías aquí superponiendo un canvas.
    // Por simplicidad en este demo, solo actualizamos los stats.
  };

  // Enviar fotogramas cada 200ms (5 FPS)
  useEffect(() => {
    if (isConnected) {
      intervalRef.current = setInterval(sendFrame, 200);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isConnected]);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gris-borde hover:border-guinda-principal transition-all">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-guinda-oscuro">{title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${isConnected ? 'bg-verde-exito text-white' : 'bg-rojo-error text-white'}`}>
          {isConnected ? 'EN VIVO' : 'DESCONECTADO'}
        </span>
      </div>
      
      <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden mb-4">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
        {/* Canvas oculto para capturar frames */}
        <canvas ref={canvasRef} width="640" height="480" className="hidden"></canvas>
      </div>

      <div className="bg-gris-claro p-4 rounded-xl">
        <h4 className="font-semibold text-guinda-oscuro mb-2">Estado en tiempo real:</h4>
        <div className="grid grid-cols-3 gap-2 text-sm text-center">
          <div className="bg-white p-2 rounded shadow-sm">
            <p className="text-gris-medio">Personas</p>
            <p className="font-bold text-lg">{stats.persons}</p>
          </div>
          <div className={`p-2 rounded shadow-sm text-white ${stats.hasMask ? 'bg-verde-exito' : 'bg-rojo-error'}`}>
            <p className="text-sm">Mascarilla</p>
            <p className="font-bold">{stats.hasMask ? 'SÍ' : 'NO'}</p>
          </div>
          <div className={`p-2 rounded shadow-sm text-white ${stats.hasHelmet ? 'bg-verde-exito' : 'bg-rojo-error'}`}>
            <p className="text-sm">Casco</p>
            <p className="font-bold">{stats.hasHelmet ? 'SÍ' : 'NO'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveCamera;
