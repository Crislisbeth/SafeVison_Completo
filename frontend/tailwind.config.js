/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'guinda-principal': '#8C1D40',
        'guinda-oscuro': '#4A0F23',
        'dorado-principal': '#E8A825',
        'gris-claro': '#F0F2F5',
        'gris-atenuado': '#A0AAB8',
        'gris-medio': '#5A6070',
        'gris-borde': '#E2E5EA',
        'casi-negro': '#5A6070',
        'verde-exito': '#2E7D32',
        'rojo-error': '#C62828',
        'naranja-adv': '#E65100',
        'blanco': '#FFFFFF',
      }
    },
  },
  plugins: [],
}