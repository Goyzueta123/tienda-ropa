export default function evaluarPassword(password) {
  if (!password) {
    return {
      nivel: '',
      porcentaje: 0,
      color: '#8794a8',
      recomendaciones: []
    };
  }

  let puntos = 0;
  const recomendaciones = [];

  if (password.length >= 8) puntos++;
  else recomendaciones.push('Usa al menos 8 caracteres.');

  if (/[A-Z]/.test(password)) puntos++;
  else recomendaciones.push('Agrega una letra mayúscula.');

  if (/[a-z]/.test(password)) puntos++;
  else recomendaciones.push('Agrega una letra minúscula.');

  if (/[0-9]/.test(password)) puntos++;
  else recomendaciones.push('Agrega un número.');

  if (/[^A-Za-z0-9]/.test(password)) puntos++;
  else recomendaciones.push('Agrega un símbolo especial.');

  if (puntos <= 2) {
    return { nivel: 'Débil', porcentaje: 33, color: '#b88e3f', recomendaciones };
  }
  if (puntos <= 4) {
    return { nivel: 'Intermedia', porcentaje: 66, color: '#d4a94d', recomendaciones };
  }
  return { nivel: 'Fuerte', porcentaje: 100, color: '#e5c779', recomendaciones };
}
