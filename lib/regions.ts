export const regions = [
  'Itabuna',
  'Salvador',
  'Feira de Santana',
  'Vitória da Conquista',
  'Camaçari',
  'Juazeiro',
  'Lauro de Freitas',
  'Ilhéus',
  'Jequié',
  'Teixeira de Freitas',
  'Outra'
];

export function getRegionFlag(region?: string) {
  if (!region || region === 'Outra') return null;
  
  // Specific city flags
  if (region === 'Itabuna') {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Bandeira_de_Itabuna.svg/200px-Bandeira_de_Itabuna.svg.png";
  }
  
  // Default Bahia flag for other cities in the state
  const bahiaCities = [
    'Salvador', 'Feira de Santana', 'Vitória da Conquista', 
    'Camaçari', 'Juazeiro', 'Lauro de Freitas', 'Ilhéus', 'Jequié', 'Teixeira de Freitas'
  ];

  if (bahiaCities.includes(region)) {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Bandeira_da_Bahia.svg/200px-Bandeira_da_Bahia.svg.png";
  }

  return null;
}
