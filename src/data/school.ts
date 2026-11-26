// Facts for the homepage. Source: veon/client.json (ids in comments). Nothing here is invented.

export const FUTURE = "Розділ у розробці";

export const contacts = {
  // company.contacts.phones, C-014
  phoneHref: "tel:+380679905050",
  phoneShort: "067 990 50 50",
  phoneFull: "+38 067 990 50 50",
  // company.contacts.emails
  email: "hello@o2school.com.ua",
  // company.contacts.hours, C-012
  hours: "Пн–Пт 08:30–19:00",
} as const;

// socials with status "confirmed" only
export const socials = [
  { name: "Instagram", href: "https://www.instagram.com/o2school.ua/" },
  { name: "Facebook", href: "https://www.facebook.com/bilingual.stem.school/" },
  { name: "YouTube", href: "https://www.youtube.com/@o2schoolua" },
] as const;

export interface Price { label: string; value: string; note?: string }
export interface Location {
  id: string;
  tab: string;
  street: string;
  city: string;
  school: string;
  grades: string;          // classes covered by the location licence (C-003)
  othersNote?: string;     // shown instead of preschool/nursery prices that the licence does not confirm (I-008, R-008)
  meals?: string;
  others: Price[];
  lyceum: boolean;
}

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// C-005, products_services[0..2] (/pricing), C-007 (lyceum only at Lemkivska 15)
export const locations: Location[] = [
  {
    id: "lemkivska",
    tab: "Лемківська 15",
    street: "вул. Лемківська 15",
    city: "Львів",
    school: "$550",
    grades: "1–9 клас",
    meals: "$70",
    // /pricing lists preschool $430 and nursery $400 here, but the licence covers school levels only (C-003, I-008)
    others: [],
    othersNote: "Дошкілля й садок на цій адресі — уточнюйте за телефоном.",
    lyceum: true,
  },
  {
    id: "navrotskoho",
    tab: "Навроцького 39",
    street: "вул. Навроцького 39",
    city: "Львів",
    school: "$550",
    grades: "1–9 клас",
    meals: "$70",
    others: [
      { label: "Дошкілля", value: "$430" },
      { label: "Садок", value: "$400" },
    ],
    lyceum: false,
  },
  {
    id: "kvitky",
    tab: "Квітки-Основ'яненка 9",
    street: "вул. Квітки-Основ'яненка 9",
    city: "Львів",
    school: "$550",
    grades: "1–4 клас",
    meals: "$70",
    others: [
      { label: "Дошкілля", value: "$400" },
      { label: "Садок", value: "$300" },
    ],
    lyceum: false,
  },
  {
    id: "vynnyky",
    tab: "Винники",
    street: "вул. Винна Гора 8в",
    city: "Винники",
    school: "$430",
    grades: "1–4 клас",
    others: [
      { label: "Дошкілля", value: "$300" },
      { label: "Садок", value: "$250" },
    ],
    lyceum: false,
  },
];

export const mapHref = (l: Location) => mapUrl(`${l.street.replace("вул. ", "вулиця ")}, ${l.city}`);

// products_services[4], C-011
export const discounts = [
  "10% за другу дитину в школі",
  "5% за другу дитину в дошкіллі та садку",
  "5% за оплату за весь рік",
  "Знижка на вступний внесок для військових (розмір уточнюйте за телефоном)",
  "Податкова знижка до 18%",
];

// products_services[3]
export const paymentRule = "Оплата в гривні за курсом продажу долара на міжбанку за попередній день. 10 навчальних місяців на рік.";
