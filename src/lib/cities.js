// Selected Mumbai Metropolitan Region cities
export const MAHARASHTRA_CITIES = [
  'Mumbai',
  'Thane',
  'Bhiwandi',
  'Navi Mumbai',
  'Vasai-Virar',
  'Panvel',
  'Kalyan-Dombivli',
]

export function isValidMaharashtraCity(city) {
  return MAHARASHTRA_CITIES.includes(String(city || '').trim())
}


