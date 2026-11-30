// Annuaire des auto-écoles partenaires
// L'entrée Ben Arous reprend les informations publiées sur elpermis.com.
export interface School {
  governorate: string
  name: string
  address: string
  phones?: string[]
  website?: string
  status: 'verified' | 'soon'
}

export const GOVERNORATES = [
  'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan', 'Bizerte',
  'Béja', 'Jendouba', 'Kef', 'Siliana', 'Sousse', 'Monastir', 'Mahdia',
  'Sfax', 'Kairouan', 'Kasserine', 'Sidi Bouzid', 'Gabès', 'Médenine',
  'Tataouine', 'Gafsa', 'Tozeur', 'Kébili',
] as const

export const SCHOOLS: School[] = [
  {
    governorate: 'Ben Arous',
    name: 'Auto Ecole Tahar Bouhcine',
    address: '35 rue 1 mai 2013, Ben Arous, Tunisie',
    phones: ['24 105 309', '22 251 540', '95 105 309'],
    website: 'https://sites.google.com/site/taharbouhcine/home',
    status: 'verified',
  },
]
