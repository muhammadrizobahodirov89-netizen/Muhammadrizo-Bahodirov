export const REGIONS = {
  '01': 'Toshkent shahri',
  '10': 'Toshkent viloyati',
  '20': 'Sirdaryo viloyati',
  '25': 'Jizzax viloyati',
  '30': 'Samarqand viloyati',
  '40': "Farg'ona viloyati",
  '50': 'Namangan viloyati',
  '60': 'Andijon viloyati',
  '70': 'Qashqadaryo viloyati',
  '75': 'Surxondaryo viloyati',
  '80': 'Buxoro viloyati',
  '85': 'Navoiy viloyati',
  '90': 'Xorazm viloyati',
  '95': "Qoraqalpog'iston Resp.",
};

export const CATEGORY_LABELS = {
  oltin: 'Oltin seriya',
  kozgu: "Ko'zgu",
  'ketma-ket': 'Ketma-ket',
  yuridik: 'Yuridik',
};

export const HERO_FEATURED_PLATE = {
  id: 'ar-01-z001zz',
  region: '01',
  format: 'individual',
  letter1: 'Z',
  digits: '001',
  letters2: 'ZZ',
  category: 'oltin',
  price: 115000000,
  transferTime: '24 soat',
  description:
    "Bir xil bosh va yakuniy harflar hamda 001 raqami uyg'unlashgan Toshkent shahridagi eng nufuzli kombinatsiyalardan biri.",
};

export const PLATES = [
  {
    id: 'ar-01-a777aa',
    region: '01',
    format: 'individual',
    letter1: 'A',
    digits: '777',
    letters2: 'AA',
    category: 'oltin',
    price: 145000000,
    transferTime: '24 soat',
    description:
      "Toshkent shahrining klassik oltin kombinatsiyasi. Uchta bir xil yettilik va to'liq A seriyasi bilan ajralib turadi.",
  },
  {
    id: 'ar-01-777aaa',
    region: '01',
    format: 'legal',
    digits: '777',
    letters3: 'AAA',
    category: 'yuridik',
    price: 168000000,
    transferTime: '24 soat',
    description:
      'Yuridik shaxslar va korporativ avtoparklar uchun mo‘ljallangan nufuzli 777 AAA davlat raqami.',
  },
  {
    id: 'ar-01-o007oo',
    region: '01',
    format: 'individual',
    letter1: 'O',
    digits: '007',
    letters2: 'OO',
    category: 'oltin',
    price: 96000000,
    transferTime: '24 soat',
    description:
      "Simmetrik O harflari va 007 raqami uyg'unligi. Zamonaviy sedan va krossoverlar uchun mukammal tanlov.",
  },
  {
    id: 'ar-10-m555mm',
    region: '10',
    format: 'individual',
    letter1: 'M',
    digits: '555',
    letters2: 'MM',
    category: 'oltin',
    price: 68000000,
    transferTime: '1 ish kuni',
    description:
      "Toshkent viloyati uchun bir xil M seriyasi va 555 raqamli to'plam. Hujjatlar to'liq tayyor holatda.",
  },
  {
    id: 'ar-01-x707xx',
    region: '01',
    format: 'individual',
    letter1: 'X',
    digits: '707',
    letters2: 'XX',
    category: 'kozgu',
    price: 52000000,
    transferTime: '24 soat',
    description:
      "Ko'zgu shaklidagi 707 raqami va bir xil X harflari bilan muvozanatli ko'rinishga ega davlat raqami.",
  },
  {
    id: 'ar-01-001vip',
    region: '01',
    format: 'legal',
    digits: '001',
    letters3: 'VIP',
    category: 'yuridik',
    price: 132000000,
    transferTime: '24 soat',
    description:
      'Kompaniya rahbariyati avtomobillari uchun rasmiy 001 VIP yuridik seriyadagi noyob raqam.',
  },
  {
    id: 'ar-30-s123ss',
    region: '30',
    format: 'individual',
    letter1: 'S',
    digits: '123',
    letters2: 'SS',
    category: 'ketma-ket',
    price: 29500000,
    transferTime: '1 ish kuni',
    description:
      "Samarqand viloyati uchun ketma-ket o'sib boruvchi 123 raqami va bir xil S seriyali chiroyli nomer.",
  },
  {
    id: 'ar-01-k808kk',
    region: '01',
    format: 'individual',
    letter1: 'K',
    digits: '808',
    letters2: 'KK',
    category: 'kozgu',
    price: 47000000,
    transferTime: '24 soat',
    description:
      "Ko'zgu 808 raqami va uchta K harfi uyg'unligi. Tezkor notarial va YHXBB rasmiylashtiruvi kafolatlanadi.",
  },
  {
    id: 'ar-60-a010aa',
    region: '60',
    format: 'individual',
    letter1: 'A',
    digits: '010',
    letters2: 'AA',
    category: 'kozgu',
    price: 34000000,
    transferTime: '1 ish kuni',
    description:
      "Andijon viloyati hudud kodi bilan 010 ko'zgu kombinatsiyasi va sof A harflari.",
  },
  {
    id: 'ar-40-f456ff',
    region: '40',
    format: 'individual',
    letter1: 'F',
    digits: '456',
    letters2: 'FF',
    category: 'ketma-ket',
    price: 24000000,
    transferTime: '1 ish kuni',
    description:
      "Farg'ona viloyati uchun 456 ketma-ket raqamli va bir xil harfli hamyonbop eksklyuziv raqam.",
  },
  {
    id: 'ar-80-500uzb',
    region: '80',
    format: 'legal',
    digits: '500',
    letters3: 'UZB',
    category: 'yuridik',
    price: 54000000,
    transferTime: '2 ish kuni',
    description:
      'Buxoro viloyati korxonalari uchun 500 UZB yaxlit raqami. Yuridik shaxs balansiga tezkor o‘tkaziladi.',
  },
  {
    id: 'ar-90-b999bb',
    region: '90',
    format: 'individual',
    letter1: 'B',
    digits: '999',
    letters2: 'BB',
    category: 'oltin',
    price: 61000000,
    transferTime: '2 ish kuni',
    description:
      'Xorazm viloyati bo‘yicha eng talabgir 999 raqami va bir xil B harfli to‘liq komplekt.',
  },
];

export function formatPlateTitle(plate) {
  if (plate.format === 'legal') {
    return `${plate.region} ${plate.digits} ${plate.letters3}`;
  }
  return `${plate.region} ${plate.letter1} ${plate.digits} ${plate.letters2}`;
}

export function formatUzs(amount) {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

export function estimateCustomPlatePrice(config) {
  let base = 8500000;
  const digits = config.digits || '000';
  const allSameDigits = digits.length === 3 && digits[0] === digits[1] && digits[1] === digits[2];
  const isRoundHundred = digits.length === 3 && digits.endsWith('00');
  const isZeroPrefix = digits === '001' || digits === '007' || digits === '010' || digits === '070';
  const isMirror = digits.length === 3 && digits[0] === digits[2] && digits[0] !== digits[1];
  const isSequence = digits === '123' || digits === '234' || digits === '345' || digits === '456' || digits === '567' || digits === '678' || digits === '789';

  if (allSameDigits) {
    base += digits === '777' ? 62000000 : 44000000;
  } else if (isZeroPrefix) {
    base += digits === '001' ? 54000000 : 32000000;
  } else if (isRoundHundred) {
    base += 21000000;
  } else if (isMirror) {
    base += 16000000;
  } else if (isSequence) {
    base += 14000000;
  }

  if (config.format === 'legal') {
    const l3 = config.letters3 || '';
    const same3 = l3.length === 3 && l3[0] === l3[1] && l3[1] === l3[2];
    base += same3 ? 28000000 : 12000000;
    if (l3 === 'VIP' || l3 === 'UZB') {
      base += 18000000;
    }
  } else {
    const l1 = config.letter1 || '';
    const l2 = config.letters2 || '';
    if (l1 && l2.length === 2 && l1 === l2[0] && l1 === l2[1]) {
      base += 24000000;
    } else if (l2.length === 2 && l2[0] === l2[1]) {
      base += 9000000;
    }
  }

  if (config.region === '01') {
    base = Math.round(base * 1.2);
  } else if (config.region === '10' || config.region === '30') {
    base = Math.round(base * 1.05);
  }

  return Math.round(base / 500000) * 500000;
}
