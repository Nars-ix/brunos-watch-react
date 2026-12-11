export interface BrandRow {
  duration: string;
  reverse: boolean;
  brands: string[];
}

/**
 * Les 32 marques de montres réparties en 5 rangées pour le défilement continu.
 */
export const BRAND_ROWS: BrandRow[] = [
  {
    duration: '70s',
    reverse: false,
    brands: [
      'Rolex',
      'Patek Philippe',
      'Audemars Piguet',
      'Richard Mille',
      'Vacheron Constantin',
      'Jaeger-LeCoultre',
      'Blancpain',
    ],
  },
  {
    duration: '85s',
    reverse: true,
    brands: [
      'Breguet',
      'Omega',
      'Cartier',
      'TAG Heuer',
      'Longines',
      'Tudor',
      'Hublot',
    ],
  },
  {
    duration: '75s',
    reverse: false,
    brands: [
      'Breitling',
      'IWC Schaffhausen',
      'Tissot',
      'Casio',
      'G-Shock',
      'Seiko',
    ],
  },
  {
    duration: '90s',
    reverse: true,
    brands: [
      'Citizen',
      'Orient',
      'Swatch',
      'Timex',
      'Q&Q',
      'Skmei',
    ],
  },
  {
    duration: '80s',
    reverse: false,
    brands: [
      'Fossil',
      'Armani Exchange',
      'Michael Kors',
      'Hugo Boss',
      'Tommy Hilfiger',
      'Guess',
    ],
  },
];

export const ALL_BRANDS: string[] = BRAND_ROWS.flatMap((row) => row.brands);
