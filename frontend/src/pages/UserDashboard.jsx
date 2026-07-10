import { useState } from 'react';
import axios from 'axios';
import LiveCamera from '../components/LiveCamera';

function UserDashboard() {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImage = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/detection/image", formData);
      setResult(response.data);
    } catch (error) {
      alert("Error al conectar con el backend. Asegúrate que esté corriendo.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gris-claro">
      <header className="bg-gradient-to-r from-guinda-principal to-dorado-principal text-white py-5 shadow">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <i className="fas fa-shield-alt text-3xl"></i>
            <h1 className="text-2xl font-bold">SafeVision</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm">Usuario</span>
            <button className="bg-white text-guinda-principal px-4 py-2 rounded-xl text-sm font-medium">Cerrar Sesión</button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-3xl font-bold text-guinda-oscuro mb-8">Detección de Casco y Mascarilla</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* CÁMARA EN VIVO */}
          <LiveCamera cameraId="Cámara Principal (Webcam)" />

          {/* Subir Imagen (Legacy) */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <i className="fas fa-upload"></i> Subir Imagen
            </h3>
            
            <label className="block border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-guinda-principal transition">
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              <i className="fas fa-cloud-upload-alt text-5xl text-gray-400 mb-4"></i>
              <p className="text-gray-600">Haz clic para subir una imagen</p>
            </label>

            {preview && (
              <div className="mt-6">
                <img src={preview} alt="preview" className="w-full rounded-xl shadow" />
              </div>
            )}
          </div>

          {/* Resultado */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-xl font-semibold mb-6">Resultado</h3>
            
            {loading && (
              <div className="text-center py-12">
                <i className="fas fa-spinner fa-spin text-4xl text-guinda-principal"></i>
                <p className="mt-4">Procesando con YOLOv8...</p>
              </div>
            )}

            {result && (
              <div className="space-y-4">
                <div className="bg-green-50 p-6 rounded-xl">
                  <p className="text-lg"><strong>Personas detectadas:</strong> {result.total_persons}</p>
                  <p className="text-lg"><strong>Mascarilla:</strong> {result.has_mask ? "✅ Sí" : "❌ No"}</p>
                  <p className="text-lg"><strong>Casco:</strong> {result.has_helmet ? "✅ Sí" : "❌ No"}</p>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Detalles de Detección:</h4>
                  <ul className="space-y-2">
                    {result.detections?.map((d, i) => (
                      <li key={i} className="flex justify-between bg-gray-50 p-3 rounded-lg">
                        <span>{d.class}</span>
                        <span className="font-medium">{(d.confidence * 100).toFixed(1)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;