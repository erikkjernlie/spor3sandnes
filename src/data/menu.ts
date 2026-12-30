// Transcribed from the published Spor 3 food menu (29 December 2026).
// Missing allergen information is deliberately distinct from an allergen-free dish.
interface DishText {
  name: string;
  description?: string;
  allergyNote?: string;
}

export interface MenuItem extends DishText {
  en: DishText;
  price: number;
  largePrice?: number;
  allergens?: string[];
}

export interface MenuSection {
  id: string;
  title: string;
  titleEn: string;
  items: MenuItem[];
}

const gratin = {
  name: "Fløtegratinerte poteter",
  en: { name: "Potatoes au gratin" },
  price: 39,
};

export const steak = {
  name: "Marinert indrefilet",
  en: {
    name: "Marinated beef fillet",
    description: `Our signature dish. Marinated beef fillet with fries and your choice of sauce. Choose 100 g or 160 g. Swap fries for potatoes au gratin for an extra ${gratin.price} kr.`,
  },
  price: 219,
  largePrice: 359,
  description: `Husets signaturrett. Marinert indrefilet av okse med fries og valgfri saus. Velg mellom 100 g og 160 g. Bytt til fløtegratinerte poteter for ${gratin.price} kr ekstra.`,
  allergens: ["gluten", "soya", "selleri", "sennep", "melk"],
};

export const ulfBurger = {
  name: "Ulf-burger",
  en: {
    name: "Ulf burger",
    description: `150 g beef patty in a brioche bun with cheese, chilli mayo, lettuce, tomato, onion and jalapeños. Served with two dips and a choice of fries or onion rings.`,
  },
  price: 269,
  description:
    "150 g storfeburger i briochebrød med ost, chilimayo, salat, tomat, løk og jalapeños. Serveres med to dipper og enten fries eller løkringer.",
  allergens: ["gluten", "soya", "sesamfrø", "sulfitt", "egg", "melk", "sennep"],
};

export const bbqBurger = {
  name: "BBQ Cheeseburger spesial",
  en: {
    name: "BBQ Cheeseburger Special",
    description: `150 g beef patty brushed with house BBQ sauce in a brioche bun with cheese, lettuce, tomato, onion and homemade dressing. Served with fries and two dips.`,
  },
  price: 259,
  description:
    "150 g storfeburger penslet med husets BBQ-saus, i briochebrød med ost, salat, tomat, løk og hjemmelaget dressing. Serveres med fries og to dipper.",
  allergens: ["gluten", "soya", "sesamfrø", "sulfitt", "egg", "melk", "sennep"],
};

export const pizzaMeatlover = {
  name: "Pizza Meatlover",
  en: {
    name: "Meatlover pizza",
    description: `29 cm pizza with house pizza sauce, cheese, strips of beef fillet, bacon, pepperoni, onion and spices.`,
    allergyNote:
      "This pizza contains cheese, but milk is missing from the listed allergens. Check with the kitchen before ordering.",
  },
  price: 229,
  description:
    "29 cm pizza med husets pizzasaus, ost, strimler av indrefilet, bacon, pepperoni, løk og krydder.",
  allergens: ["gluten", "sulfitt", "selleri"],
  allergyNote:
    "Pizzaen har ost, men melk er ikke oppført i allergenlisten. Sjekk med kjøkkenet før du bestiller.",
};

export const nachos = {
  name: "Nachos",
  en: {
    name: "Nachos",
    description: `Tortilla chips baked with cheese, seasoned minced beef, jalapeños, onion and peppers. Served with salsa and sour cream.`,
  },
  price: 199,
  description:
    "Ostegratinerte tortillachips med husets tacokjøttdeig, jalapeños, løk og paprika. Serveres med salsa og rømme.",
  allergens: ["melk", "sulfitt"],
};

export const fishAndChips = {
  name: "Fish & chips",
  en: {
    name: "Fish & chips",
    description: `Deep-fried Alaska pollock fillet with fries and remoulade.`,
  },
  price: 249,
  description: "Frityrstekt filet av Alaska pollock med fries og remulade.",
  allergens: ["gluten", "melk", "fisk"],
};

export const steakSandwich = {
  name: "Steak sandwich",
  en: {
    name: "Steak sandwich",
    description: `Marinated roast beef with onion and remoulade on house focaccia.`,
  },
  price: 199,
  description: "Marinert roastbiff med løk og remulade på husets focaccia.",
  allergens: ["soya", "selleri", "sennep", "melk", "gluten"],
};

export const menuSections: MenuSection[] = [
  {
    id: "biff",
    title: "Biff",
    titleEn: "Steak",
    items: [
      steak,
      {
        name: "Biffsnadder deluxe",
        en: {
          name: "Deluxe beef strips",
          description: `Strips of beef fillet sautéed in our house oil with onion and peppers. Served with fries and your choice of sauce.`,
        },
        price: 269,
        description:
          "Strimlet indrefilet av okse stekt i husets spesialolje med løk og paprika. Serveres med fries og valgfri saus.",
        allergens: ["soya", "selleri", "sennep", "melk", "gluten"],
      },
      steakSandwich,
    ],
  },
  {
    id: "burger",
    title: "Burger",
    titleEn: "Burgers",
    items: [ulfBurger, bbqBurger],
  },
  {
    id: "pizza",
    title: "Pizza",
    titleEn: "Pizza",
    items: [
      pizzaMeatlover,
      {
        name: "Pizza Mexicaneren",
        en: {
          name: "Mexican pizza",
          description: `29 cm pizza with house pizza sauce, cheese, tortilla chips, seasoned minced beef and jalapeños. Served with sour cream and salsa.`,
        },
        price: 219,
        description:
          "29 cm pizza med husets pizzasaus, ost, nachochips, tacokjøttdeig og jalapeños. Serveres med rømme og salsa.",
        allergens: ["gluten", "sulfitt", "selleri", "melk"],
      },
    ],
  },
  {
    id: "pubmat",
    title: "Pubmat",
    titleEn: "Pub food",
    items: [
      nachos,
      fishAndChips,
      {
        name: "Crispy chicken tenders",
        en: {
          name: "Crispy chicken tenders",
          description: `Three large pieces of fried chicken with fries and two dips.`,
        },
        price: 269,
        description:
          "Tre store biter frityrstekt kylling med fries og to dipper.",
        allergens: ["gluten", "melk", "egg"],
      },
      {
        name: "Crispy kyllingsalat",
        en: {
          name: "Crispy chicken salad",
          description: `Crispy chicken pieces with lettuce, tomato, cucumber and peppers. Served with house focaccia and dressing.`,
        },
        price: 239,
        description:
          "Sprø kyllingbiter, frisk salat, tomat, agurk og paprika. Serveres med husets focaccia og dressing.",
        allergens: ["gluten", "sulfitt", "melk"],
      },
      {
        name: "Gambas pil pil",
        en: {
          name: "Gambas pil pil",
          description: `Prawns in chilli and garlic oil with house focaccia.`,
        },
        price: 119,
        description: "Scampi i chili- og hvitløksolje med husets focaccia.",
        allergens: ["gluten", "skalldyr"],
      },
      {
        name: "Fries",
        en: { name: "Fries", description: `Served with aioli and BBQ dip.` },
        price: 69,
        description: "Serveres med aioli og BBQ-dip.",
        allergens: ["egg", "sulfitt", "soya"],
      },
    ],
  },
  {
    id: "dessert",
    title: "Dessert",
    titleEn: "Desserts",
    items: [
      { name: "Karamellbrownie", en: { name: "Caramel brownie" }, price: 109 },
      { name: "Crème brûlée", en: { name: "Crème brûlée" }, price: 109 },
    ],
  },
  {
    id: "ekstra",
    title: "Ekstra",
    titleEn: "Extras",
    items: [
      { name: "Ost", en: { name: "Cheese" }, price: 15 },
      { name: "Béarnaisesaus", en: { name: "Béarnaise sauce" }, price: 20 },
      { name: "Peppersaus", en: { name: "Pepper sauce" }, price: 20 },
      { name: "Rømme", en: { name: "Sour cream" }, price: 15 },
      { name: "Salsa", en: { name: "Salsa" }, price: 15 },
      { name: "Remulade", en: { name: "Remoulade" }, price: 25 },
      gratin,
      {
        name: "Råstekte poteter",
        en: { name: "Pan-fried potatoes" },
        price: 25,
      },
    ],
  },
];

const allergenNames: Record<string, string> = {
  gluten: "gluten",
  soya: "soya",
  selleri: "celery",
  sennep: "mustard",
  melk: "milk",
  sesamfrø: "sesame seeds",
  sulfitt: "sulphites",
  egg: "egg",
  fisk: "fish",
  skalldyr: "shellfish",
};

export function localizeItem(item: MenuItem, english: boolean): MenuItem {
  if (!english) return item;
  return {
    ...item,
    ...item.en,
    allergens: item.allergens?.map((key) => allergenNames[key] ?? key),
  };
}

// Keep the fragment unchanged when a guest switches language.
export function dishId(item: MenuItem) {
  return (
    "dish-" +
    item.name
      .toLowerCase()
      .replace(/ø/g, "o")
      .replace(/æ/g, "ae")
      .normalize("NFD")
      .replace(/\p{Mark}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
  );
}

export function storyDishes(burger: boolean, english: boolean) {
  return (burger ? [ulfBurger, bbqBurger] : [steak]).map((item) => ({
    ...localizeItem(item, english),
    id: dishId(item),
  }));
}

export function menuFor(english: boolean) {
  return menuSections.map((section) => ({
    ...section,
    title: english ? section.titleEn : section.title,
    items: section.items.map((item) => ({
      ...localizeItem(item, english),
      id: dishId(item),
    })),
  }));
}
