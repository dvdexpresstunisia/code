export interface Testimonial { name: string; quote: string; lang: 'ar' | 'fr' }

// Avis publiés par les utilisateurs du site original
export const TESTIMONIALS: Testimonial[] = [
  { name: 'Hamdi', quote: "Merci, j'ai eu 28/30.", lang: 'fr' },
  { name: 'Sana', quote: 'Excellent Site Web, Merci elpermis.', lang: 'fr' },
]
