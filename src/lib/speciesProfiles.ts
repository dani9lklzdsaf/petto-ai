/**
 * Petto — Species Profile Configuration
 *
 * This is the single source of truth for species-aware logic.
 * Do NOT hardcode species checks inside UI components.
 * Always reference these profiles.
 */

export type Species =
  | "DOG"
  | "CAT"
  | "RABBIT"
  | "BIRD"
  | "FISH"
  | "REPTILE"
  | "GUINEA_PIG"
  | "HAMSTER"
  | "FERRET"
  | "SMALL_MAMMAL"
  | "OTHER";

export type LifeStage = "PUPPY_KITTEN" | "JUNIOR" | "ADULT" | "MATURE" | "SENIOR" | "GERIATRIC";

export interface SpeciesProfile {
  species: Species;
  label: string;
  emoji: string;
  /** Whether this species can become pregnant (viviparous mammals) */
  canBePregnant: boolean;
  /** Whether "dental" health module applies */
  hasDentalModule: boolean;
  /** Whether standard mammal bloodwork CBC/Chem applies */
  hasStandardBloodwork: boolean;
  /** Whether GI/digestive module applies */
  hasDigestiveModule: boolean;
  /** Whether water quality module replaces standard health */
  isAquatic: boolean;
  /** Whether reproductive module includes egg-laying */
  isEggLaying: boolean;
  /** Health modules shown for this species */
  healthModules: HealthModule[];
  /** Nutrition considerations */
  nutritionNotes: string[];
  /** Critical warning triggers */
  warningTriggers: string[];
  /** Life stage labels */
  lifeStageLabels: Partial<Record<LifeStage, string>>;
}

export type HealthModule =
  | "overview"
  | "bloodwork"
  | "dental"
  | "digestive"
  | "skin_coat"
  | "weight"
  | "medication"
  | "vaccination"
  | "parasite_prevention"
  | "reproductive"
  | "kidney_urinary"
  | "hydration"
  | "blood_pressure"
  | "respiratory"
  | "fiber_diet"
  | "water_quality"
  | "tank_environment"
  | "disease_observation"
  | "plumage"
  | "beak_nails"
  | "droppings";

export const SPECIES_PROFILES: Record<Species, SpeciesProfile> = {
  DOG: {
    species: "DOG",
    label: "Dog",
    emoji: "🐶",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: [
      "overview", "bloodwork", "dental", "digestive", "skin_coat",
      "weight", "medication", "vaccination", "parasite_prevention", "reproductive",
    ],
    nutritionNotes: [
      "Life stage (puppy, adult, senior)",
      "Activity level",
      "Weight management",
      "Breed considerations",
      "Allergies and sensitivities",
      "Treat allowance",
      "Current veterinary diet restrictions",
    ],
    warningTriggers: ["vomiting", "diarrhea", "lethargy", "loss of appetite", "weight loss"],
    lifeStageLabels: {
      PUPPY_KITTEN: "Puppy",
      JUNIOR: "Junior",
      ADULT: "Adult",
      MATURE: "Mature Adult",
      SENIOR: "Senior",
      GERIATRIC: "Geriatric",
    },
  },

  CAT: {
    species: "CAT",
    label: "Cat",
    emoji: "🐱",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: [
      "overview", "bloodwork", "dental", "digestive", "kidney_urinary",
      "weight", "hydration", "blood_pressure", "medication", "vaccination",
      "parasite_prevention", "reproductive",
    ],
    nutritionNotes: [
      "Hydration (wet vs dry food ratio)",
      "Urinary tract health",
      "Weight and obesity prevention",
      "Post-sterilization diet adjustment",
      "Life stage (kitten, adult, senior)",
      "Allergies and food sensitivities",
      "Kidney-friendly diet if indicated",
    ],
    warningTriggers: [
      "not eating", "not drinking", "vomiting", "straining to urinate",
      "blood in urine", "sudden weight loss", "excessive thirst",
    ],
    lifeStageLabels: {
      PUPPY_KITTEN: "Kitten",
      JUNIOR: "Junior",
      ADULT: "Adult",
      MATURE: "Mature Adult",
      SENIOR: "Senior",
      GERIATRIC: "Geriatric",
    },
  },

  RABBIT: {
    species: "RABBIT",
    label: "Rabbit",
    emoji: "🐰",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: [
      "overview", "bloodwork", "dental", "digestive", "fiber_diet",
      "weight", "medication", "vaccination", "reproductive",
    ],
    nutritionNotes: [
      "Unlimited hay (timothy or orchard grass) must be the foundation",
      "Fresh leafy greens daily",
      "Limited pellets (plain, no seed mixes)",
      "Fresh water always available",
      "Avoid sugary treats and fruit in excess",
      "No iceberg lettuce, cabbage, or high-starch foods",
    ],
    warningTriggers: [
      "not eating hay", "reduced fecal output", "no droppings",
      "hunched posture", "teeth grinding", "head tilt",
      "GI stasis — SEEK VETERINARY CARE IMMEDIATELY",
    ],
    lifeStageLabels: {
      PUPPY_KITTEN: "Kit / Young",
      JUNIOR: "Junior",
      ADULT: "Adult",
      SENIOR: "Senior",
    },
  },

  BIRD: {
    species: "BIRD",
    label: "Bird",
    emoji: "🐦",
    canBePregnant: false,
    hasDentalModule: false,
    hasStandardBloodwork: true, // avian-specific panels
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: true,
    healthModules: [
      "overview", "bloodwork", "respiratory", "droppings",
      "plumage", "beak_nails", "weight", "medication", "reproductive",
    ],
    nutritionNotes: [
      "Species-appropriate pellet base (parrots, finches, canaries differ)",
      "Fresh vegetables and some fruits",
      "Limited seeds (high fat)",
      "Avoid avocado, chocolate, caffeine, onion, garlic — all toxic",
      "Calcium source important for egg-laying females",
      "Fresh water daily",
    ],
    warningTriggers: [
      "fluffed feathers", "sitting on cage floor", "labored breathing",
      "tail bobbing", "discharge from nostrils", "abnormal droppings",
      "weight loss", "chronic egg-laying",
    ],
    lifeStageLabels: {
      PUPPY_KITTEN: "Chick / Juvenile",
      ADULT: "Adult",
      SENIOR: "Senior",
    },
  },

  FISH: {
    species: "FISH",
    label: "Fish",
    emoji: "🐟",
    canBePregnant: false,
    hasDentalModule: false,
    hasStandardBloodwork: false,
    hasDigestiveModule: false,
    isAquatic: true,
    isEggLaying: true,
    healthModules: [
      "water_quality", "tank_environment", "disease_observation", "droppings",
    ],
    nutritionNotes: [
      "Species-specific diet (herbivore, carnivore, omnivore)",
      "Feed only what fish consume in 2–3 minutes",
      "Avoid overfeeding — degrades water quality",
      "Varied diet recommended for most species",
    ],
    warningTriggers: [
      "white spots (ich)", "fin rot", "abnormal swimming", "surface gasping",
      "loss of color", "bloating", "lethargy",
    ],
    lifeStageLabels: {
      ADULT: "Adult",
    },
  },

  REPTILE: {
    species: "REPTILE",
    label: "Reptile",
    emoji: "🦎",
    canBePregnant: false, // most are egg-laying; viviparous exceptions need vet
    hasDentalModule: false,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: true,
    healthModules: [
      "overview", "bloodwork", "digestive", "weight", "medication",
      "reproductive", "tank_environment",
    ],
    nutritionNotes: [
      "Species-specific (insectivore, herbivore, omnivore)",
      "UVB lighting required for most species",
      "Calcium and vitamin D3 supplementation",
      "Correct environmental temperatures critical",
    ],
    warningTriggers: [
      "not eating", "labored breathing", "discharge from mouth or nose",
      "abnormal swelling", "retained shed",
    ],
    lifeStageLabels: {
      ADULT: "Adult",
      SENIOR: "Senior",
    },
  },

  GUINEA_PIG: {
    species: "GUINEA_PIG",
    label: "Guinea Pig",
    emoji: "🐹",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: [
      "overview", "bloodwork", "dental", "digestive", "fiber_diet",
      "weight", "medication", "reproductive",
    ],
    nutritionNotes: [
      "Vitamin C required daily (cannot synthesize)",
      "Unlimited hay",
      "Fresh vegetables rich in vitamin C",
      "Limited pellets",
      "No sugary treats",
    ],
    warningTriggers: [
      "not eating", "weight loss", "dental problems",
      "scurvy signs (rough coat, swollen joints)",
    ],
    lifeStageLabels: {
      PUPPY_KITTEN: "Pup",
      ADULT: "Adult",
      SENIOR: "Senior",
    },
  },

  HAMSTER: {
    species: "HAMSTER",
    label: "Hamster",
    emoji: "🐹",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: false,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: ["overview", "digestive", "dental", "weight", "medication", "reproductive"],
    nutritionNotes: [
      "Species-appropriate pellet or block base",
      "Fresh vegetables in small amounts",
      "Avoid watery vegetables (diarrhea risk)",
      "Fresh water always available",
    ],
    warningTriggers: ["wetness around tail (wet tail)", "not eating", "lethargy"],
    lifeStageLabels: { ADULT: "Adult", SENIOR: "Senior" },
  },

  FERRET: {
    species: "FERRET",
    label: "Ferret",
    emoji: "🦡",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: true,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: [
      "overview", "bloodwork", "dental", "digestive",
      "weight", "medication", "vaccination", "reproductive",
    ],
    nutritionNotes: [
      "Obligate carnivore — high protein, high fat, low carbohydrate",
      "No plant-based proteins or complex carbohydrates",
      "Fresh water always available",
    ],
    warningTriggers: ["hypoglycemia signs", "hair loss flanks (adrenal)", "not eating", "lethargy"],
    lifeStageLabels: { PUPPY_KITTEN: "Kit", ADULT: "Adult", SENIOR: "Senior" },
  },

  SMALL_MAMMAL: {
    species: "SMALL_MAMMAL",
    label: "Small Mammal",
    emoji: "🐾",
    canBePregnant: true,
    hasDentalModule: true,
    hasStandardBloodwork: false,
    hasDigestiveModule: true,
    isAquatic: false,
    isEggLaying: false,
    healthModules: ["overview", "digestive", "weight", "medication"],
    nutritionNotes: ["Species-specific diet required", "Consult a veterinarian familiar with the species"],
    warningTriggers: ["not eating", "lethargy", "abnormal droppings"],
    lifeStageLabels: { ADULT: "Adult" },
  },

  OTHER: {
    species: "OTHER",
    label: "Other",
    emoji: "🐾",
    canBePregnant: false,
    hasDentalModule: false,
    hasStandardBloodwork: false,
    hasDigestiveModule: false,
    isAquatic: false,
    isEggLaying: false,
    healthModules: ["overview", "medication"],
    nutritionNotes: ["Consult a veterinarian experienced with this species"],
    warningTriggers: [],
    lifeStageLabels: { ADULT: "Adult" },
  },
};

/** Get profile for a given species string (case-insensitive safe) */
export function getSpeciesProfile(species: string): SpeciesProfile {
  const key = species.toUpperCase() as Species;
  return SPECIES_PROFILES[key] ?? SPECIES_PROFILES.OTHER;
}

/** All species options for select dropdowns */
export const SPECIES_OPTIONS: { value: Species; label: string; emoji: string }[] = [
  { value: "DOG", label: "Dog", emoji: "🐶" },
  { value: "CAT", label: "Cat", emoji: "🐱" },
  { value: "RABBIT", label: "Rabbit", emoji: "🐰" },
  { value: "BIRD", label: "Bird", emoji: "🐦" },
  { value: "FISH", label: "Fish", emoji: "🐟" },
  { value: "REPTILE", label: "Reptile", emoji: "🦎" },
  { value: "GUINEA_PIG", label: "Guinea Pig", emoji: "🐹" },
  { value: "HAMSTER", label: "Hamster", emoji: "🐹" },
  { value: "FERRET", label: "Ferret", emoji: "🦡" },
  { value: "SMALL_MAMMAL", label: "Small Mammal", emoji: "🐾" },
  { value: "OTHER", label: "Other", emoji: "🐾" },
];

/** Reproductive status options — only shown when species.canBePregnant */
export const REPRODUCTIVE_STATUS_OPTIONS = [
  { value: "UNKNOWN", label: "Unknown" },
  { value: "NOT_APPLICABLE", label: "Not Applicable" },
  { value: "INTACT", label: "Intact (not spayed/neutered)" },
  { value: "SPAYED_NEUTERED", label: "Spayed / Neutered" },
  { value: "NOT_PREGNANT", label: "Not Pregnant" },
  { value: "POSSIBLE_PREGNANCY", label: "Possible Pregnancy" },
  { value: "VET_CONFIRMED_PREGNANT", label: "Veterinarian Confirmed Pregnant" },
  { value: "LACTATING", label: "Lactating" },
  { value: "IN_HEAT", label: "In Heat / Estrus" },
] as const;

export type ReproductiveStatus = typeof REPRODUCTIVE_STATUS_OPTIONS[number]["value"];

/** Food safety risk levels */
export type FoodRisk = "SAFE" | "CAUTION" | "AVOID" | "TOXIC";

export interface FoodSafetyEntry {
  food: string;
  species: Species[];
  risk: FoodRisk;
  notes: string;
}

/**
 * Minimal built-in food safety reference.
 * This is NOT exhaustive — always verify with a veterinarian.
 */
export const FOOD_SAFETY_DB: FoodSafetyEntry[] = [
  { food: "Grapes / Raisins", species: ["DOG", "CAT"], risk: "TOXIC", notes: "Can cause acute kidney failure. No safe dose established." },
  { food: "Xylitol (artificial sweetener)", species: ["DOG"], risk: "TOXIC", notes: "Causes rapid insulin release and hypoglycemia. Potentially fatal." },
  { food: "Chocolate", species: ["DOG", "CAT", "RABBIT", "GUINEA_PIG", "HAMSTER", "FERRET"], risk: "TOXIC", notes: "Contains theobromine and caffeine. Toxic to most pets." },
  { food: "Onion / Garlic", species: ["DOG", "CAT"], risk: "TOXIC", notes: "Causes oxidative damage to red blood cells. All forms are dangerous." },
  { food: "Avocado", species: ["DOG", "CAT", "BIRD", "RABBIT", "GUINEA_PIG"], risk: "TOXIC", notes: "Contains persin. Especially dangerous for birds." },
  { food: "Macadamia nuts", species: ["DOG"], risk: "TOXIC", notes: "Can cause weakness, hyperthermia and vomiting." },
  { food: "Alcohol", species: ["DOG", "CAT", "BIRD", "RABBIT", "GUINEA_PIG", "HAMSTER", "FERRET"], risk: "TOXIC", notes: "Highly toxic to all pets." },
  { food: "Coffee / Caffeine", species: ["DOG", "CAT", "BIRD", "RABBIT"], risk: "TOXIC", notes: "Can cause cardiac arrhythmias and neurological signs." },
  { food: "Cooked bones", species: ["DOG", "CAT"], risk: "AVOID", notes: "Splinter easily and can cause intestinal perforation." },
  { food: "Dairy products", species: ["DOG", "CAT", "RABBIT"], risk: "CAUTION", notes: "Many pets are lactose intolerant. Small amounts may cause GI upset." },
  { food: "Blueberries", species: ["DOG"], risk: "SAFE", notes: "Safe as occasional treats. Rich in antioxidants." },
  { food: "Carrots", species: ["DOG", "CAT", "RABBIT", "GUINEA_PIG"], risk: "SAFE", notes: "Good as treats. High in natural sugars — moderation for weight-sensitive pets." },
  { food: "Apple (no seeds/core)", species: ["DOG", "CAT", "RABBIT", "GUINEA_PIG"], risk: "SAFE", notes: "Seeds contain cyanogenic compounds — remove completely." },
  { food: "Plain cooked chicken", species: ["DOG", "CAT"], risk: "SAFE", notes: "Good protein source. No seasoning, bones or skin." },
  { food: "Plain cooked rice", species: ["DOG", "CAT"], risk: "SAFE", notes: "Easily digestible. Good for GI upset." },
  { food: "Iceberg lettuce", species: ["RABBIT", "GUINEA_PIG"], risk: "AVOID", notes: "High water content, very low nutrition. Can cause loose stools." },
  { food: "Timothy hay", species: ["RABBIT", "GUINEA_PIG"], risk: "SAFE", notes: "Essential foundation of rabbit and guinea pig diet." },
];

/** Get food safety for a specific species */
export function getFoodSafety(food: string, species: Species): FoodSafetyEntry | undefined {
  const q = food.toLowerCase();
  return FOOD_SAFETY_DB.find(
    (e) => e.food.toLowerCase().includes(q) && e.species.includes(species)
  );
}
