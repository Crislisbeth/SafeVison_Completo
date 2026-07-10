import React, { useState } from 'react';
import axios from 'axios';

const UploadPhoto = () => {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    
    const userEmail = sessionStorage.getItem('userEmail') || 'Anónimo';
    formData.append('user_email', userEmail);

    try {
      const res = await axios.post('http://localhost:8000/api/detection/image', formData);
      setResult(res.data);
    } catch (err) {
      setError("Error al procesar la imagen. Verifica la conexión con el servidor.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-guinda-oscuro mb-8">Análisis Manual de Fotografías</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Columna Izquierda: Subir y Vista Previa */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gris-borde">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-guinda-oscuro">
              <i className="fas fa-upload text-dorado-principal"></i> Subir Imagen
            </h3>
            
            <label className="block border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-guinda-principal hover:bg-gris-claro transition-all">
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              <i className="fas fa-cloud-upload-alt text-5xl text-gris-atenuado mb-4"></i>
              <p className="text-gris-medio font-medium">Haz clic para subir una imagen</p>
            </label>

            {preview && (
              <div className="mt-6 relative rounded-xl overflow-hidden shadow-md">
                <img src={preview} alt="Vista previa" className="w-full h-auto object-cover" />
                <div className="absolute top-2 left-2 bg-guinda-oscuro/80 text-white p-2 rounded-lg backdrop-blur-sm">
                  <i className="fas fa-brain"></i>
                </div>
              </div>
            )}
          </div>

          {/* Columna Derecha: Resultados */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gris-borde">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-guinda-oscuro">
              <i className="fas fa-poll text-dorado-principal"></i> Resultado
            </h3>
            
            {loading && (
              <div className="text-center py-12 text-guinda-principal">
                <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
                <p className="font-medium">Procesando con IA...</p>
              </div>
            )}

            {error && (
              <div className="bg-rojo-error/10 text-rojo-error p-4 rounded-xl flex items-center gap-3">
                <i className="fas fa-exclamation-triangle text-xl"></i>
                <p>{error}</p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                <div className="bg-verde-exito/10 border border-verde-exito/20 p-6 rounded-xl">
                  <ul className="space-y-3 text-lg">
                    <li className="flex justify-between items-center">
                      <span className="font-medium text-gris-medio">Personas detectadas:</span>
                      <span className="font-bold text-guinda-oscuro">{result.total_persons}</span>
                    </li>
                    <li className="flex justify-between items-center border-t border-verde-exito/10 pt-3">
                      <span className="font-medium text-gris-medio">Mascarilla:</span>
                      {result.has_mask ? (
                        <span className="font-bold text-verde-exito flex items-center gap-2"><i className="fas fa-check-circle"></i> Sí</span>
                      ) : (
                        <span className="font-bold text-rojo-error flex items-center gap-2"><i className="fas fa-times-circle"></i> No</span>
                      )}
                    </li>
                    <li className="flex justify-between items-center border-t border-verde-exito/10 pt-3">
                      <span className="font-medium text-gris-medio">Casco:</span>
                      {result.has_helmet ? (
                        <span className="font-bold text-verde-exito flex items-center gap-2"><i className="fas fa-check-circle"></i> Sí</span>
                      ) : (
                        <span className="font-bold text-rojo-error flex items-center gap-2"><i className="fas fa-times-circle"></i> No</span>
                      )}
                    </li>
                  </ul>
                </div>

                {result.detections && result.detections.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gris-medio mb-3">Detalles de Detección:</h4>
                    <ul className="space-y-2">
                      {result.detections.map((d, i) => (
                        <li key={i} className="flex justify-between bg-gris-claro p-4 rounded-xl border border-gris-borde">
                          <span className="font-semibold text-guinda-oscuro">{d.class}</span>
                          <span className="text-dorado-principal font-medium">{(d.confidence * 100).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {!loading && !result && !error && (
              <div className="text-center py-12 text-gris-atenuado border-2 border-dashed border-gris-borde rounded-xl">
                <i className="fas fa-image text-4xl mb-3"></i>
                <p>Sube una imagen para ver los resultados</p>
              </div>
            )}
          </div>
        </div>
    </div>
  );
};

export default UploadPhoto;
