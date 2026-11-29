// Category -> comparable groups. Products can only be compared with others of the SAME group ("type").
export const CATEGORY_TYPES = {
  Fertilizer: ["Chemical Fertilizer", "Organic & Bio Fertilizer", "Micronutrient"],
  Irrigation: ["Drip Irrigation", "Sprinkler Irrigation", "Solar Pump"],
  Seeds: ["Seeds"],
};
export const CATEGORIES = Object.keys(CATEGORY_TYPES);
export const CROPS = ["Wheat", "Rice", "Maize", "Mustard", "Cotton", "Bajra", "Chickpea"];

// The group a product is compared within
export const groupOf = (p) => p.type || p.category;