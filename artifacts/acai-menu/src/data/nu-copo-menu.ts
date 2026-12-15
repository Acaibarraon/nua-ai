export interface ProductSize {
  name: string;
  price: number;
  maxFreeToppings: number;
  subtitle?: string;
}

export interface ToppingGroup {
  name: string;
  type: string;
  maxFree: number;
  required: boolean;
}

export interface LocalProduct {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  isFeatured: boolean;
  isAvailable: boolean;
  isVisible?: boolean;
  sizes: ProductSize[];
  flavors?: string[];
  maxFreeToppings: number;
  toppingGroups: ToppingGroup[];
  badge?: string;
  heroWatermark?: string;
  heroShortLabel?: string;
  heroColor?: string;
  heroFloaters?: string[];
}

export interface LocalCategory {
  id: number;
  name: string;
  description: string;
  icon: 'CupSoda' | 'IceCream' | 'Gift';
  displayOrder: number;
}

export interface LocalTopping {
  id: number;
  name: string;
  category: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
}

export const BRAND_INFO = {
  name: 'NU Copo Açaí',
  shortName: 'NU Copo',
  tagline: 'Açaí de verdade',
  slogan: 'A felicidade que cabe em um copo',
  verse: 'Provérbios 16:3',
  whatsappDisplay: '(67) 99281-4408',
  whatsappNumber: '5567992814408',
  whatsappUrl: 'https://wa.me/5567992814408',
  instagramHandle: '@nu.copoacai',
  instagramUrl: 'https://instagram.com/nu.copoacai',
  extraToppingPrice: 2.0,
  deliveryNote: 'Taxa de entrega conforme a localização',
};

export const NU_CATEGORIES: LocalCategory[] = [
  {
    id: 1,
    name: 'Copo Tradicional',
    description:
      'Açaí de verdade no copo! Escolha 300ml (1 a 3 acompanhamentos) ou 500ml (1 a 5 acompanhamentos). Adicionais extras por R$ 2,00 cada.',
    icon: 'CupSoda',
    displayOrder: 1,
  },
  {
    id: 2,
    name: 'Novidade: Açaí Trufado',
    description:
      'Um açaí trufado, com camadas de açaí, creme de Ninho e creme de Avelã, para uma explosão de sabor em cada colher!',
    icon: 'IceCream',
    displayOrder: 2,
  },
];

export const NU_TOPPINGS: LocalTopping[] = [
  {
    id: 1,
    name: 'Ovomaltine',
    category: 'Crocantes & Doces',
    price: 2.0,
    isAvailable: true,
  },
  {
    id: 2,
    name: 'Chocoball',
    category: 'Crocantes & Doces',
    price: 2.0,
    isAvailable: true,
  },
  {
    id: 3,
    name: 'M&M',
    category: 'Crocantes & Doces',
    price: 2.0,
    isAvailable: true,
  },
  {
    id: 4,
    name: 'Paçoca',
    category: 'Crocantes & Doces',
    price: 2.0,
    imageUrl: '/images/topping-pacoca.jpg',
    isAvailable: true,
  },
  {
    id: 5,
    name: 'Leite Ninho',
    category: 'Cremes & Leite',
    price: 2.0,
    imageUrl: '/images/topping-leite-ninho.jpg',
    isAvailable: true,
  },
  {
    id: 6,
    name: 'Leite Condensado',
    category: 'Cremes & Leite',
    price: 2.0,
    imageUrl: '/images/topping-condensed-milk.jpg',
    isAvailable: true,
  },
  {
    id: 7,
    name: 'Creme de Avelã',
    category: 'Cremes & Leite',
    price: 2.0,
    imageUrl: '/images/topping_nutella_1784747030980.jpg',
    isAvailable: true,
  },
  {
    id: 8,
    name: 'Creme de Ninho',
    category: 'Cremes & Leite',
    price: 2.0,
    imageUrl: '/images/topping-leite-ninho.jpg',
    isAvailable: true,
  },
  {
    id: 9,
    name: 'Morango',
    category: 'Frutas Frescas',
    price: 2.0,
    imageUrl: '/images/topping-strawberry.jpg',
    isAvailable: true,
  },
  {
    id: 10,
    name: 'Banana',
    category: 'Frutas Frescas',
    price: 2.0,
    imageUrl: '/images/topping-banana.jpg',
    isAvailable: true,
  },
  {
    id: 11,
    name: 'Uva',
    category: 'Frutas Frescas',
    price: 2.0,
    isAvailable: true,
  },
];

export const NU_PRODUCTS: LocalProduct[] = [
  {
    id: 1,
    categoryId: 1,
    name: 'Copo Tradicional',
    description:
      'Açaí de verdade no copo! Escolha entre 300ml (1 a 3 acompanhamentos) ou 500ml (1 a 5 acompanhamentos).',
    imageUrl: '/images/acai_tradicional_v2_1785247703489.jpg',
    basePrice: 20.0,
    isFeatured: true,
    isAvailable: true,
    isVisible: true,
    badge: '300ml • 500ml',
    heroWatermark: 'TRADICIONAL',
    heroShortLabel: 'Tradicional',
    heroColor: '#5b1888',
    heroFloaters: ['Morango', 'Leite Ninho', 'Ovomaltine'],
    sizes: [
      {
        name: '300ml',
        subtitle: '1 a 3 acompanhamentos',
        price: 20.0,
        maxFreeToppings: 3,
      },
      {
        name: '500ml',
        subtitle: '1 a 5 acompanhamentos',
        price: 28.0,
        maxFreeToppings: 5,
      },
    ],
    maxFreeToppings: 3,
    toppingGroups: [
      {
        name: 'Acompanhamentos',
        type: 'toppings',
        maxFree: 3,
        required: false,
      },
    ],
  },
  {
    id: 2,
    categoryId: 2,
    name: 'Açaí Trufado',
    description:
      'Novidade! Um açaí trufado com camadas de açaí, creme de Ninho e creme de Avelã, para uma explosão de sabor em cada colher!',
    imageUrl: '/images/acai_leite_po_v2_1785247824910.jpg',
    basePrice: 31.9,
    isFeatured: true,
    isAvailable: true,
    isVisible: true,
    badge: 'Novidade',
    heroWatermark: 'TRUFADO',
    heroShortLabel: 'Trufado',
    heroColor: '#733519',
    heroFloaters: ['Tentação Duo', 'Ninho Cremoso', 'Explosão de Avelã'],
    flavors: [
      'Tentação Duo (Ninho & Avelã)',
      'Ninho Cremoso',
      'Explosão de Avelã',
    ],
    sizes: [
      {
        name: '300ml',
        subtitle: 'Copo 300ml',
        price: 31.9,
        maxFreeToppings: 0,
      },
      {
        name: '500ml',
        subtitle: 'Copo 500ml',
        price: 41.9,
        maxFreeToppings: 0,
      },
    ],
    maxFreeToppings: 0,
    toppingGroups: [
      {
        name: 'Acompanhamentos Extras (R$ 2,00 cada)',
        type: 'toppings',
        maxFree: 0,
        required: false,
      },
    ],
  },
];
