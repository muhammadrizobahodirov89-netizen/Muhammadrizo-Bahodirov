export const IMAGES = {
  heroBucket: '/src/assets/images/kfc_hero_bucket_1796271891352.jpg',
  bucket: '/src/assets/images/kfc_menu_bucket_1796271892171.jpg',
  burger: '/src/assets/images/kfc_menu_burger_1796271892136.jpg',
  twister: '/src/assets/images/kfc_menu_twister_1796271891819.jpg',
  combo: '/src/assets/images/kfc_menu_combo_1796271892053.jpg',
  wings: '/src/assets/images/kfc_menu_wings_1796271892749.jpg',
};

export const CATEGORY_LABELS = {
  basket: 'Basketlar',
  burger: 'Burgerlar',
  tvister: 'Tvisterlar',
  kombo: 'Kombo',
  qanot: 'Qanotchalar',
};

export const MENU_ITEMS = [
  {
    id: 'sanders-basket-l',
    title: 'Sanders Basket L',
    category: 'basket',
    spice: 'original',
    calories: '1420 kkal',
    portion: '12 dona',
    price: 119000,
    image: IMAGES.bucket,
    description:
      "6 ta qarsildoq tovuq oyog'i, 6 ta qanotcha va 2 ta tanlangan sous. 3-4 kishilik davra uchun ideal to'plam.",
  },
  {
    id: 'duet-basket-s',
    title: 'Duet Basket',
    category: 'basket',
    spice: 'spicy',
    calories: '980 kkal',
    portion: '8 dona + Fri',
    price: 89000,
    image: IMAGES.heroBucket,
    description:
      "4 ta achchiq qanotcha, 4 ta strips va katta porsiyali kartoshka fri. Ikki kishilik to'yimli kechki ovqat.",
  },
  {
    id: 'zinger-burger',
    title: 'Zinger Burger',
    category: 'burger',
    spice: 'spicy',
    calories: '510 kkal',
    portion: '215 g',
    price: 39000,
    image: IMAGES.burger,
    description:
      "Achchiq ziravorlarda qovurilgan butun tovuq filesi, chedder pishlog'i, aysberg salati va qora murchli mayonez.",
  },
  {
    id: 'shefburger-original',
    title: 'Shefburger Original',
    category: 'burger',
    spice: 'original',
    calories: '465 kkal',
    portion: '205 g',
    price: 34000,
    image: IMAGES.burger,
    description:
      "11 xil ziravorli yumshoq tovuq filesi, pishirilgan briosh bulochkasi, yangi salat bargi va maxsus Sezar sousi.",
  },
  {
    id: 'twister-original',
    title: 'Tvister Original',
    category: 'tvister',
    spice: 'original',
    calories: '430 kkal',
    portion: '195 g',
    price: 36000,
    image: IMAGES.twister,
    description:
      'Qizdirilgan bug‘doy tortilyasida ikkita qarsildoq strips, yangi pomidor bo‘laklari, salat va sarimsoqli sous.',
  },
  {
    id: 'boksmaster-spicy',
    title: 'Boksmaster Achchiq',
    category: 'tvister',
    spice: 'spicy',
    calories: '640 kkal',
    portion: '265 g',
    price: 44000,
    image: IMAGES.twister,
    description:
      "Xashbraun kartoshka kotleti, achchiq tovuq filesi, pishloq bo'lagi va yangi sabzavotlar uyg'unlashgan yirik roll.",
  },
  {
    id: 'tenders-kombo',
    title: 'Tenders Kombo',
    category: 'kombo',
    spice: 'original',
    calories: '860 kkal',
    portion: '4 strips + Fri + Cola',
    price: 59000,
    image: IMAGES.combo,
    description:
      "4 ta oltinrang strips, o'rta porsiyali kartoshka fri, yangi koulslou salati va muzdek Coca-Cola 0.5L.",
  },
  {
    id: 'shef-kombo-l',
    title: 'Shef Kombo L',
    category: 'kombo',
    spice: 'spicy',
    calories: '940 kkal',
    portion: 'Zinger + Fri + Cola',
    price: 64000,
    image: IMAGES.combo,
    description:
      "Afsonaviy Zinger Burger, katta porsiyali qarsildoq kartoshka fri, pishloqli sous va salqin Coca-Cola.",
  },
  {
    id: 'hot-wings-9',
    title: 'Achchiq Qanotchalar (9 dona)',
    category: 'qanot',
    spice: 'spicy',
    calories: '690 kkal',
    portion: '9 dona + 2 sous',
    price: 54000,
    image: IMAGES.wings,
    description:
      "KFC ning mashhur achchiq panirovkasida qovurilgan 9 ta qanotcha hamda sarimsoqli va chili souslar.",
  },
  {
    id: 'strips-wings-mix',
    title: 'Qanotcha va Fri Misk',
    category: 'qanot',
    spice: 'original',
    calories: '720 kkal',
    portion: '6 qanot + Fri',
    price: 49000,
    image: IMAGES.wings,
    description:
      "Oltinrang qovurilgan tovuq qanotchalari, dengiz tuzi sepilgan kartoshka fri va ikkita maxsus sous.",
  },
  {
    id: 'mega-basket-xl',
    title: 'Mega Basket XL',
    category: 'basket',
    spice: 'original',
    calories: '2150 kkal',
    portion: '20 dona',
    price: 169000,
    image: IMAGES.bucket,
    description:
      "Oila va do'stlar davrasi uchun katta savat: 8 ta tovuq oyog'i, 8 ta qanotcha, 4 ta strips va 3 ta sous.",
  },
  {
    id: 'double-cheese-burger',
    title: 'Double Shef Burger',
    category: 'burger',
    spice: 'original',
    calories: '620 kkal',
    portion: '260 g',
    price: 46000,
    image: IMAGES.burger,
    description:
      "Ikki qavat qarsildoq tovuq filesi, ikki hissa eritilgan chedder pishlog'i va xushbo'y sousli to'yimli burger.",
  },
];

export const FREE_DELIVERY_THRESHOLD = 150000;
export const DELIVERY_FEE = 15000;

export function formatUzs(amount) {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}
