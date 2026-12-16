// Demo catalogue for Souq Auto. One source for both the app's offline fallback (sample.ts)
// and the database seed (scripts/seed-sql.mjs). Sellers and prices are examples.

export const MAKES: [id: string, name: string][] = [
  ["toyota", "Toyota"], ["nissan", "Nissan"], ["lexus", "Lexus"], ["mitsubishi", "Mitsubishi"],
  ["hyundai", "Hyundai"], ["kia", "Kia"], ["honda", "Honda"], ["ford", "Ford"], ["chevrolet", "Chevrolet"],
];

/** model id, make id, name, engine/trim variants */
export const MODELS: [string, string, string, string[]][] = [
  ["toyota-land-cruiser", "toyota", "Land Cruiser", ["3.5L V6 twin-turbo · GXR", "3.3L V6 diesel · VX"]],
  ["toyota-prado", "toyota", "Prado", ["4.0L V6 · VXR", "2.7L · TXL"]],
  ["toyota-hilux", "toyota", "Hilux", ["2.7L · GLX", "4.0L V6 · Adventure"]],
  ["toyota-camry", "toyota", "Camry", ["2.5L · SE", "3.5L V6 · Grande"]],
  ["nissan-patrol", "nissan", "Patrol", ["4.0L V6 · SE", "5.6L V8 · LE Platinum"]],
  ["nissan-sunny", "nissan", "Sunny", ["1.6L · SV"]],
  ["lexus-lx", "lexus", "LX", ["3.5L V6 twin-turbo · LX600"]],
  ["mitsubishi-pajero", "mitsubishi", "Pajero", ["3.8L V6 · GLS"]],
  ["hyundai-tucson", "hyundai", "Tucson", ["2.5L · GL"]],
  ["kia-sportage", "kia", "Sportage", ["2.5L · EX"]],
  ["toyota-corolla", "toyota", "Corolla", ["1.6L · XLi", "2.0L · Sport"]],
  ["toyota-yaris", "toyota", "Yaris", ["1.5L · SE"]],
  ["toyota-fortuner", "toyota", "Fortuner", ["2.7L · EXR", "4.0L V6 · VXR"]],
  ["toyota-rav4", "toyota", "RAV4", ["2.5L · EX", "2.5L Hybrid · Limited"]],
  ["nissan-altima", "nissan", "Altima", ["2.5L · SV"]],
  ["nissan-x-trail", "nissan", "X-Trail", ["2.5L · SV"]],
  ["nissan-kicks", "nissan", "Kicks", ["1.6L · SV"]],
  ["lexus-es", "lexus", "ES", ["2.5L · ES250", "3.5L V6 · ES350"]],
  ["mitsubishi-attrage", "mitsubishi", "Attrage", ["1.2L · GLX"]],
  ["hyundai-elantra", "hyundai", "Elantra", ["2.0L · Smart"]],
  ["hyundai-accent", "hyundai", "Accent", ["1.6L · Comfort"]],
  ["kia-pegas", "kia", "Pegas", ["1.4L · LX"]],
  ["honda-civic", "honda", "Civic", ["2.0L · LX", "1.5L Turbo · Sport"]],
  ["honda-accord", "honda", "Accord", ["1.5L Turbo · LX"]],
  ["ford-ranger", "ford", "Ranger", ["2.3L · XLT", "3.0L V6 · Raptor"]],
  ["chevrolet-tahoe", "chevrolet", "Tahoe", ["5.3L V8 · LT"]],
];

export const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

export const CATEGORIES: [slug: string, name: string, icon: string][] = [
  ["interior", "Interior", "interior"], ["electronics", "Electronics", "electronics"], ["lighting", "Lighting", "lighting"],
  ["car-care", "Car care", "care"], ["exterior", "Exterior", "exterior"], ["maintenance", "Maintenance", "maintenance"],
];

/** id, name, emirate, initials, rating, plan, offers installation */
export const SELLERS: [string, string, string, string, number, string, boolean][] = [
  ["al-noor", "Al Noor Car Accessories", "Sharjah", "AN", 4.8, "growth", true],
  ["ajman-hub", "Ajman Car Hub", "Ajman", "AH", 4.5, "starter", false],
  ["desert-tech", "Desert Auto Tech", "Dubai", "DT", 4.6, "growth", true],
  ["gulf-shine", "Gulf Shine Detailing", "Ajman", "GS", 4.7, "starter", true],
  ["emirates-tint", "Emirates Tint & Wrap", "Dubai", "ET", 4.4, "growth", true],
  ["northern-lights", "Northern Lights Auto", "Ras Al Khaimah", "NL", 4.6, "growth", false],
  ["capital-auto", "Capital Auto Parts", "Abu Dhabi", "CA", 4.7, "pro", true],
  ["fujairah-4x4", "Fujairah 4x4 Gear", "Fujairah", "F4", 4.5, "starter", true],
];

const SUV = ["toyota-land-cruiser", "toyota-prado", "nissan-patrol", "lexus-lx", "mitsubishi-pajero", "toyota-fortuner", "chevrolet-tahoe"];
const PICKUP = ["toyota-hilux", "ford-ranger"];
const SEDAN = ["toyota-camry", "toyota-corolla", "nissan-altima", "nissan-sunny", "hyundai-elantra", "hyundai-accent", "honda-civic", "honda-accord", "lexus-es", "kia-pegas", "toyota-yaris", "mitsubishi-attrage"];
const CROSSOVER = ["hyundai-tucson", "kia-sportage", "toyota-rav4", "nissan-x-trail", "nissan-kicks"];
const TOYOTA = ["toyota-land-cruiser", "toyota-prado", "toyota-hilux", "toyota-camry", "toyota-corolla", "toyota-yaris", "toyota-fortuner", "toyota-rav4"];

export type Fits = "universal" | { models: string[]; from: number; to: number };

export type DemoProduct = {
  id: string; seller: string; cat: string; sub: string; art: string; name: string; sku: string;
  price: number; was?: number; install?: number; stock: number; rating: number; reviews: number;
  fits: Fits; desc: string;
};

const all = (from = 2018, to = 2026) => ({ models: [...SUV, ...PICKUP, ...SEDAN, ...CROSSOVER], from, to });

export const PRODUCTS: DemoProduct[] = [
  // ---------- electronics
  { id: "dash-cam-4k", seller: "al-noor", cat: "electronics", sub: "Dash cams", art: "dashcam", name: "4K front & rear dash cam with Wi‑Fi and GPS", sku: "DC-4K-210", price: 459, was: 549, install: 75, stock: 24, rating: 4.8, reviews: 126, fits: { models: [...SUV, ...PICKUP], from: 2016, to: 2026 }, desc: "Records front and rear in 4K + 1080p, parking mode, phone app over Wi‑Fi. Hidden wiring available with installation." },
  { id: "dash-cam-1080", seller: "capital-auto", cat: "electronics", sub: "Dash cams", art: "dashcam", name: "1080p mini dash cam with night vision", sku: "DC-MINI-1080", price: 199, install: 50, stock: 40, rating: 4.5, reviews: 318, fits: "universal", desc: "Tiny windscreen camera with loop recording and crash lock. Plugs into the 12V socket." },
  { id: "android-screen-123", seller: "desert-tech", cat: "electronics", sub: "Screens", art: "screen", name: "12.3\" Android screen with wireless CarPlay", sku: "AS-123-PR", price: 1250, install: 150, stock: 5, rating: 4.6, reviews: 58, fits: { models: ["toyota-land-cruiser", "toyota-prado"], from: 2018, to: 2024 }, desc: "Factory-look frame, keeps steering controls and the reversing camera. Fitting takes about 2 hours." },
  { id: "android-screen-10-hilux", seller: "fujairah-4x4", cat: "electronics", sub: "Screens", art: "screen", name: "10\" Android head unit, Hilux frame kit", sku: "AS-10-HLX", price: 890, was: 990, install: 120, stock: 9, rating: 4.4, reviews: 41, fits: { models: ["toyota-hilux", "toyota-fortuner"], from: 2018, to: 2026 }, desc: "4 GB RAM, CarPlay & Android Auto, includes dash frame and wiring harness for Hilux/Fortuner." },
  { id: "android-screen-9-sedan", seller: "desert-tech", cat: "electronics", sub: "Screens", art: "screen", name: "9\" Android screen with CarPlay, sedan fit", sku: "AS-9-SDN", price: 690, install: 100, stock: 14, rating: 4.3, reviews: 77, fits: { models: SEDAN, from: 2018, to: 2025 }, desc: "Plug-in harness for popular sedans. Bluetooth calls, maps and music." },
  { id: "parking-sensors", seller: "al-noor", cat: "electronics", sub: "Sensors", art: "sensor", name: "Rear parking sensors, 4 pcs", sku: "PS-4-BLK", price: 189, install: 60, stock: 31, rating: 4.7, reviews: 89, fits: "universal", desc: "Colour-matched sensors with beeper and LED distance display." },
  { id: "reverse-camera", seller: "capital-auto", cat: "electronics", sub: "Cameras", art: "camera", name: "HD reversing camera with guide lines", sku: "RC-HD-170", price: 149, install: 60, stock: 27, rating: 4.5, reviews: 102, fits: "universal", desc: "170° wide view, waterproof IP68, works with most aftermarket screens." },
  { id: "usb-c-charger", seller: "ajman-hub", cat: "electronics", sub: "Chargers", art: "charger", name: "65W dual USB‑C car charger", sku: "CH-65-DUO", price: 79, stock: 80, rating: 4.5, reviews: 212, fits: "universal", desc: "Fast-charges a laptop and phone together from the 12V socket." },
  { id: "wireless-charger-mount", seller: "desert-tech", cat: "electronics", sub: "Phone holders", art: "phone", name: "15W wireless charging phone mount", sku: "PH-15W-AUTO", price: 129, stock: 52, rating: 4.4, reviews: 167, fits: "universal", desc: "Auto-clamping arms, vent and dashboard clips included." },
  { id: "tyre-inflator", seller: "northern-lights", cat: "electronics", sub: "Tyre inflators", art: "inflator", name: "Cordless tyre inflator with pressure gauge", sku: "TI-CORD-150", price: 175, stock: 33, rating: 4.6, reviews: 94, fits: "universal", desc: "Set the PSI and it stops on its own. USB-C rechargeable, LED torch." },
  { id: "jump-starter", seller: "fujairah-4x4", cat: "electronics", sub: "Jump starters", art: "battery", name: "2000A jump starter power bank", sku: "JS-2000", price: 299, was: 349, stock: 18, rating: 4.7, reviews: 63, fits: "universal", desc: "Starts petrol engines up to 8.0L and diesel up to 6.0L. Doubles as a phone power bank." },

  // ---------- interior
  { id: "floor-mats-7d", seller: "ajman-hub", cat: "interior", sub: "Floor mats", art: "mats", name: "7D custom floor mats, black", sku: "FM-7D-LC22", price: 349, stock: 11, rating: 4.7, reviews: 64, fits: { models: ["toyota-land-cruiser"], from: 2022, to: 2026 }, desc: "Laser-measured, raised edges, waterproof. Full set for 3 rows." },
  { id: "floor-mats-hilux", seller: "fujairah-4x4", cat: "interior", sub: "Floor mats", art: "mats", name: "All-weather rubber mats, double cab", sku: "FM-RB-HLX", price: 189, stock: 22, rating: 4.6, reviews: 48, fits: { models: PICKUP, from: 2018, to: 2026 }, desc: "Deep-tray rubber for sand and mud. Fits double-cab pickups." },
  { id: "floor-mats-sedan", seller: "al-noor", cat: "interior", sub: "Floor mats", art: "mats", name: "5D leather floor mats, beige stitch", sku: "FM-5D-SDN", price: 249, stock: 30, rating: 4.5, reviews: 85, fits: { models: SEDAN, from: 2018, to: 2026 }, desc: "Tailored for popular sedans, easy-wipe leather surface." },
  { id: "floor-mats-crossover", seller: "capital-auto", cat: "interior", sub: "Floor mats", art: "mats", name: "3D TPE floor liners, crossover fit", sku: "FM-3D-CRS", price: 279, stock: 19, rating: 4.6, reviews: 39, fits: { models: CROSSOVER, from: 2019, to: 2026 }, desc: "Odourless TPE with raised lips. Front and rear set." },
  { id: "seat-covers-beige", seller: "al-noor", cat: "interior", sub: "Seat covers", art: "seat", name: "Leather seat covers, beige", sku: "SC-LTH-BG", price: 420, install: 50, stock: 9, rating: 4.6, reviews: 37, fits: { models: ["toyota-land-cruiser", "nissan-patrol", "toyota-prado"], from: 2019, to: 2026 }, desc: "Airbag-safe stitching, heat-resistant leather for UAE summers." },
  { id: "seat-covers-black-sedan", seller: "ajman-hub", cat: "interior", sub: "Seat covers", art: "seat", name: "Breathable seat covers, black & red", sku: "SC-MSH-BR", price: 260, install: 40, stock: 16, rating: 4.3, reviews: 52, fits: { models: SEDAN, from: 2018, to: 2026 }, desc: "Cooling mesh centre panels, full 5-seat set." },
  { id: "sunshade-front", seller: "al-noor", cat: "interior", sub: "Sunshades", art: "sunshade", name: "Front windscreen sunshade", sku: "SS-LC-01", price: 69, stock: 0, rating: 4.4, reviews: 140, fits: { models: ["toyota-land-cruiser"], from: 2008, to: 2026 }, desc: "Reflective, folds into a pouch. Cuts dashboard heat in parked cars." },
  { id: "sunshade-universal", seller: "northern-lights", cat: "interior", sub: "Sunshades", art: "sunshade", name: "Umbrella-style windscreen sunshade", sku: "SS-UMB-L", price: 59, stock: 70, rating: 4.5, reviews: 410, fits: "universal", desc: "Opens like an umbrella in seconds. Large size for SUVs and pickups." },
  { id: "steering-cover", seller: "gulf-shine", cat: "interior", sub: "Steering covers", art: "steering", name: "Alcantara steering wheel cover", sku: "SW-ALC-38", price: 89, stock: 44, rating: 4.4, reviews: 76, fits: "universal", desc: "38 cm, stays cool in summer heat, non-slip grip." },
  { id: "car-perfume", seller: "gulf-shine", cat: "interior", sub: "Fragrance", art: "perfume", name: "Oud car perfume, vent clip", sku: "PF-OUD-01", price: 35, stock: 120, rating: 4.7, reviews: 530, fits: "universal", desc: "Long-lasting oud and amber scent, refillable." },
  { id: "trunk-organizer", seller: "capital-auto", cat: "interior", sub: "Organisers", art: "organizer", name: "Foldable boot organiser, 3 sections", sku: "OR-BOOT-3", price: 79, stock: 38, rating: 4.5, reviews: 88, fits: "universal", desc: "Non-slip base, lid, folds flat when not in use." },

  // ---------- lighting
  { id: "led-fog", seller: "al-noor", cat: "lighting", sub: "Fog lights", art: "foglight", name: "LED fog lights, pair", sku: "LT-FOG-H11", price: 130, install: 40, stock: 18, rating: 4.5, reviews: 51, fits: { models: [...TOYOTA, "nissan-patrol"], from: 2018, to: 2026 }, desc: "H11 fitting, 6000K white, plug and play." },
  { id: "led-headlight-bulbs", seller: "northern-lights", cat: "lighting", sub: "Headlight bulbs", art: "bulb", name: "LED headlight bulbs H4, pair", sku: "LT-H4-LED", price: 165, install: 40, stock: 25, rating: 4.4, reviews: 133, fits: { models: [...SEDAN, ...PICKUP], from: 2018, to: 2024 }, desc: "Brighter, whiter light with a cut-off pattern that won't dazzle others. Check local rules before fitting." },
  { id: "light-bar", seller: "fujairah-4x4", cat: "lighting", sub: "Light bars", art: "lightbar", name: "22\" LED light bar with wiring kit", sku: "LT-BAR-22", price: 245, install: 90, stock: 12, rating: 4.6, reviews: 29, fits: { models: [...PICKUP, ...SUV], from: 2018, to: 2026 }, desc: "For off-road use. Spot/flood combo beam, switch and relay included." },
  { id: "interior-ambient", seller: "desert-tech", cat: "lighting", sub: "Ambient lights", art: "ambient", name: "RGB ambient light strips, app control", sku: "LT-AMB-RGB", price: 99, install: 80, stock: 34, rating: 4.3, reviews: 71, fits: "universal", desc: "Footwell and dash strips with music sync and 16 million colours." },

  // ---------- car care
  { id: "ceramic-kit", seller: "gulf-shine", cat: "car-care", sub: "Coatings", art: "bottle", name: "Ceramic coating kit 50 ml", sku: "CC-CER-50", price: 189, stock: 42, rating: 4.8, reviews: 96, fits: "universal", desc: "9H ceramic coating with applicator and microfiber cloths. Lasts up to 2 years." },
  { id: "microfiber-pack", seller: "ajman-hub", cat: "car-care", sub: "Cloths", art: "cloth", name: "Microfiber towel pack, 10 pcs", sku: "MF-10", price: 45, stock: 3, rating: 4.6, reviews: 301, fits: "universal", desc: "400 GSM, scratch-free drying and polishing." },
  { id: "waterless-wash", seller: "gulf-shine", cat: "car-care", sub: "Wash", art: "spray", name: "Waterless wash & wax spray 750 ml", sku: "CW-WWX-750", price: 49, stock: 95, rating: 4.5, reviews: 207, fits: "universal", desc: "Lifts dust without scratching — made for daily UAE dust." },
  { id: "interior-cleaner", seller: "al-noor", cat: "car-care", sub: "Interior care", art: "spray", name: "Leather & dashboard cleaner 500 ml", sku: "CI-LTH-500", price: 39, stock: 60, rating: 4.6, reviews: 144, fits: "universal", desc: "Cleans and adds UV protection to leather, vinyl and plastics." },
  { id: "car-vacuum", seller: "capital-auto", cat: "car-care", sub: "Vacuums", art: "vacuum", name: "Cordless car vacuum, 12 kPa", sku: "CV-12K", price: 159, stock: 26, rating: 4.4, reviews: 118, fits: "universal", desc: "Handheld with crevice and brush tools, USB-C charging." },
  { id: "polish-machine", seller: "gulf-shine", cat: "car-care", sub: "Polishers", art: "polisher", name: "Dual-action polisher kit", sku: "CP-DA-900", price: 399, was: 459, stock: 7, rating: 4.7, reviews: 33, fits: "universal", desc: "900W with 3 pads and compound — safe for beginners." },

  // ---------- exterior
  { id: "window-tint", seller: "emirates-tint", cat: "exterior", sub: "Window tint", art: "tint", name: "Nano ceramic window tint, fitted", sku: "WT-NANO-50", price: 650, stock: 50, rating: 4.6, reviews: 92, fits: all(), desc: "Heat-rejecting ceramic film, fitted at the shop. Shade options within UAE limits." },
  { id: "ppf-front", seller: "emirates-tint", cat: "exterior", sub: "Paint protection", art: "shield", name: "PPF front kit (bonnet, bumper, mirrors)", sku: "PPF-FRONT", price: 1800, stock: 15, rating: 4.7, reviews: 24, fits: { models: [...SUV, ...CROSSOVER], from: 2020, to: 2026 }, desc: "Self-healing clear film against stone chips. Price includes fitting." },
  { id: "car-cover", seller: "northern-lights", cat: "exterior", sub: "Car covers", art: "cover", name: "Sun-proof car cover, SUV size", sku: "CC-SUV-XL", price: 149, stock: 29, rating: 4.3, reviews: 68, fits: { models: [...SUV, ...CROSSOVER, ...PICKUP], from: 2018, to: 2026 }, desc: "Silver reflective outer layer and soft inner lining, with mirror pockets." },
  { id: "roof-rack", seller: "fujairah-4x4", cat: "exterior", sub: "Roof racks", art: "roofrack", name: "Aluminium roof rack platform", sku: "RR-ALU-LC", price: 2350, install: 200, stock: 4, rating: 4.8, reviews: 17, fits: { models: ["toyota-land-cruiser", "toyota-prado", "nissan-patrol"], from: 2018, to: 2026 }, desc: "Low-profile flat rack, 75 kg dynamic load. Bolt-on, no drilling." },
  { id: "side-steps", seller: "fujairah-4x4", cat: "exterior", sub: "Side steps", art: "step", name: "Side steps, black powder coat", sku: "SS-HLX-BK", price: 780, install: 150, stock: 8, rating: 4.5, reviews: 21, fits: { models: PICKUP, from: 2018, to: 2026 }, desc: "Steel steps with anti-slip pads for double-cab pickups." },
  { id: "mud-flaps", seller: "ajman-hub", cat: "exterior", sub: "Mud flaps", art: "mudflap", name: "Mud flaps, set of 4", sku: "MF-SET4", price: 95, install: 40, stock: 36, rating: 4.4, reviews: 57, fits: { models: [...PICKUP, ...SUV, "toyota-rav4"], from: 2018, to: 2026 }, desc: "Flexible rubber, protects paint from stones and sand." },

  // ---------- maintenance
  { id: "engine-oil-5w30", seller: "capital-auto", cat: "maintenance", sub: "Engine oil", art: "oil", name: "Fully synthetic engine oil 5W‑30, 4 L", sku: "EO-5W30-4", price: 139, stock: 64, rating: 4.7, reviews: 260, fits: { models: [...SEDAN, ...CROSSOVER], from: 2018, to: 2026 }, desc: "Meets API SP. Check your owner's manual for the grade." },
  { id: "engine-oil-0w20", seller: "capital-auto", cat: "maintenance", sub: "Engine oil", art: "oil", name: "Fully synthetic engine oil 0W‑20, 4 L", sku: "EO-0W20-4", price: 149, stock: 40, rating: 4.8, reviews: 175, fits: { models: TOYOTA, from: 2018, to: 2026 }, desc: "Low-viscosity oil specified for many recent Toyota engines." },
  { id: "air-filter-lc", seller: "northern-lights", cat: "maintenance", sub: "Filters", art: "filter", name: "Engine air filter", sku: "AF-LC-35", price: 85, install: 20, stock: 21, rating: 4.6, reviews: 49, fits: { models: ["toyota-land-cruiser", "lexus-lx"], from: 2022, to: 2026 }, desc: "OEM-spec replacement for the 3.5L twin-turbo." },
  { id: "cabin-filter", seller: "al-noor", cat: "maintenance", sub: "Filters", art: "filter", name: "Carbon cabin air filter", sku: "CF-CARB", price: 55, install: 15, stock: 58, rating: 4.5, reviews: 112, fits: { models: [...TOYOTA, "lexus-es", "lexus-lx"], from: 2018, to: 2026 }, desc: "Traps dust and smells — change every 10,000 km in UAE conditions." },
  { id: "wiper-blades", seller: "ajman-hub", cat: "maintenance", sub: "Wipers", art: "wiper", name: "Frameless wiper blades, pair", sku: "WB-FRM-2616", price: 69, install: 10, stock: 47, rating: 4.4, reviews: 156, fits: all(), desc: "Heat-resistant rubber. Sizes matched to your car." },
  { id: "battery-70ah", seller: "capital-auto", cat: "maintenance", sub: "Batteries", art: "battery", name: "70Ah car battery, 2-year warranty", sku: "BT-70AH", price: 420, stock: 13, rating: 4.6, reviews: 88, fits: { models: [...SUV, ...PICKUP, "toyota-camry", "honda-accord"], from: 2018, to: 2026 }, desc: "Heat-tolerant battery built for Gulf summers. Free fitting and old battery pickup." },
  { id: "brake-pads", seller: "northern-lights", cat: "maintenance", sub: "Brakes", art: "brake", name: "Ceramic brake pads, front set", sku: "BP-CER-F", price: 210, install: 80, stock: 15, rating: 4.5, reviews: 44, fits: { models: [...SEDAN, ...CROSSOVER], from: 2018, to: 2025 }, desc: "Low-dust ceramic pads. Fitting includes a brake check." },
];
