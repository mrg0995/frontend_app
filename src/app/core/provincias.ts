/**
 * Capitales de provincia de España (y Ceuta y Melilla) con sus coordenadas.
 * Se usan en el desplegable de ubicación del formulario del artículo y en el mapa del detalle.
 * Las coordenadas son el centro de la ciudad: el mapa pinta un círculo alrededor, no un punto exacto.
 */
export interface Provincia {
  /** Nombre que se guarda en la ubicación del artículo */
  nombre: string;
  lat: number;
  lng: number;
  /** Otras formas de escribirla (para reconocer ubicaciones antiguas escritas a mano) */
  alias?: string[];
}

export const PROVINCIAS: Provincia[] = [
  { nombre: 'A Coruña', lat: 43.3623, lng: -8.4115, alias: ['La Coruña', 'Coruña'] },
  { nombre: 'Albacete', lat: 38.9943, lng: -1.8585 },
  { nombre: 'Alicante', lat: 38.3452, lng: -0.481, alias: ['Alacant'] },
  { nombre: 'Almería', lat: 36.834, lng: -2.4637 },
  { nombre: 'Ávila', lat: 40.6565, lng: -4.6818 },
  { nombre: 'Badajoz', lat: 38.8794, lng: -6.9707 },
  { nombre: 'Barcelona', lat: 41.3874, lng: 2.1686 },
  { nombre: 'Bilbao', lat: 43.263, lng: -2.935, alias: ['Bizkaia', 'Vizcaya'] },
  { nombre: 'Burgos', lat: 42.3439, lng: -3.6969 },
  { nombre: 'Cáceres', lat: 39.4753, lng: -6.3724 },
  { nombre: 'Cádiz', lat: 36.5271, lng: -6.2886 },
  { nombre: 'Castellón de la Plana', lat: 39.9864, lng: -0.0513, alias: ['Castellón', 'Castelló'] },
  { nombre: 'Ceuta', lat: 35.8894, lng: -5.3213 },
  { nombre: 'Ciudad Real', lat: 38.9848, lng: -3.9274 },
  { nombre: 'Córdoba', lat: 37.8882, lng: -4.7794 },
  { nombre: 'Cuenca', lat: 40.0704, lng: -2.1374 },
  { nombre: 'Girona', lat: 41.9794, lng: 2.8214, alias: ['Gerona'] },
  { nombre: 'Granada', lat: 37.1773, lng: -3.5986 },
  { nombre: 'Guadalajara', lat: 40.6329, lng: -3.1669 },
  { nombre: 'Huelva', lat: 37.2614, lng: -6.9447 },
  { nombre: 'Huesca', lat: 42.1401, lng: -0.4089 },
  { nombre: 'Jaén', lat: 37.7796, lng: -3.7849 },
  { nombre: 'Las Palmas de Gran Canaria', lat: 28.1235, lng: -15.4363, alias: ['Las Palmas'] },
  { nombre: 'León', lat: 42.5987, lng: -5.5671 },
  { nombre: 'Lleida', lat: 41.6176, lng: 0.62, alias: ['Lérida'] },
  { nombre: 'Logroño', lat: 42.4627, lng: -2.445, alias: ['La Rioja'] },
  { nombre: 'Lugo', lat: 43.0097, lng: -7.5568 },
  { nombre: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { nombre: 'Málaga', lat: 36.7213, lng: -4.4214 },
  { nombre: 'Melilla', lat: 35.2923, lng: -2.9381 },
  { nombre: 'Murcia', lat: 37.9922, lng: -1.1307 },
  { nombre: 'Ourense', lat: 42.3358, lng: -7.8639, alias: ['Orense'] },
  { nombre: 'Oviedo', lat: 43.3614, lng: -5.8494, alias: ['Asturias'] },
  { nombre: 'Palencia', lat: 42.0095, lng: -4.5288 },
  { nombre: 'Palma', lat: 39.5696, lng: 2.6502, alias: ['Palma de Mallorca', 'Mallorca', 'Baleares'] },
  { nombre: 'Pamplona', lat: 42.8125, lng: -1.6458, alias: ['Iruña', 'Navarra'] },
  { nombre: 'Pontevedra', lat: 42.431, lng: -8.6444 },
  { nombre: 'Salamanca', lat: 40.9701, lng: -5.6635 },
  { nombre: 'San Sebastián', lat: 43.3183, lng: -1.9812, alias: ['Donostia', 'Donostia-San Sebastián', 'Gipuzkoa', 'Guipúzcoa'] },
  { nombre: 'Santa Cruz de Tenerife', lat: 28.4636, lng: -16.2518, alias: ['Tenerife'] },
  { nombre: 'Santander', lat: 43.4623, lng: -3.81, alias: ['Cantabria'] },
  { nombre: 'Segovia', lat: 40.9429, lng: -4.1088 },
  { nombre: 'Sevilla', lat: 37.3891, lng: -5.9845 },
  { nombre: 'Soria', lat: 41.7666, lng: -2.479 },
  { nombre: 'Tarragona', lat: 41.1189, lng: 1.2445 },
  { nombre: 'Teruel', lat: 40.3456, lng: -1.1065 },
  { nombre: 'Toledo', lat: 39.8628, lng: -4.0273 },
  { nombre: 'Valencia', lat: 39.4699, lng: -0.3763, alias: ['València'] },
  { nombre: 'Valladolid', lat: 41.6523, lng: -4.7245 },
  { nombre: 'Vitoria-Gasteiz', lat: 42.8467, lng: -2.6716, alias: ['Vitoria', 'Gasteiz', 'Álava', 'Araba'] },
  { nombre: 'Zamora', lat: 41.5034, lng: -5.7468 },
  { nombre: 'Zaragoza', lat: 41.6488, lng: -0.8891 }
];

/** Minúsculas, sin tildes y sin espacios de sobra, para comparar nombres */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
}

/**
 * Busca la provincia de una ubicación escrita como texto («Madrid», «madrid », «Donostia»...).
 * Devuelve null si viene vacía o no está en la lista: en ese caso no se pinta el mapa.
 */
export function buscarProvincia(ubicacion: string | null | undefined): Provincia | null {
  if (!ubicacion) return null;
  const buscada = normalizar(ubicacion);
  return PROVINCIAS.find(p => [p.nombre, ...(p.alias ?? [])].some(n => normalizar(n) === buscada)) ?? null;
}
