// Free-licence photos (Unsplash License) used until sellers upload their own.
// Each entry: the image id on images.unsplash.com and the Unsplash page it came from.
const PHOTOS = {
  heroDesert: ["1565081188891-72179dbf09c7", "https://unsplash.com/photos/dlbafD-mHnM"], // Land Cruiser in the Dubai desert
  heroNight: ["1629377856766-72c3bb4c86c6", "https://unsplash.com/photos/amU9vLxBj9U"], // black SUV at night
  heroStudio: ["1760713170685-b67abc3be5ad", "https://unsplash.com/photos/u4JORqhtIS4"], // SUV under studio lights
  desertSuv: ["1609331340465-3be30433482d", "https://unsplash.com/photos/_PDndqdsA3o"], // black SUV on sand
  taillights: ["1768396055034-fa546d0ace8a", "https://unsplash.com/photos/Hf3DDEXNdxY"],
  wetRoad: ["1769194779755-ba4fced9bccf", "https://unsplash.com/photos/fSBYj0VMNd4"],
  dashcam: ["1737676122106-39cd380fcc44", "https://unsplash.com/photos/12o2NLBtf-o"],
  carplay: ["1648892936786-de40bb1080a6", "https://unsplash.com/photos/vEbmGrevc8s"],
  leather: ["1643142314893-28d9797a0d2b", "https://unsplash.com/photos/84reOd0Qcto"],
  headlights: ["1641369108441-5d98b66ae61a", "https://unsplash.com/photos/VOi_YjO5Xy0"],
  headlights2: ["1731552392409-d0a8ecd58579", "https://unsplash.com/photos/qtFnOA6NJbs"],
  polishing: ["1702863080525-94875b63d1e1", "https://unsplash.com/photos/RTK0x8nODqA"],
  washing: ["1694678505383-676d78ea3b96", "https://unsplash.com/photos/phP5Qa0CauQ"],
  interiorClean: ["1708805282695-ef186db20192", "https://unsplash.com/photos/M5lsL2E4ot0"],
  mechanic: ["1643700973089-baa86a1ab9ee", "https://unsplash.com/photos/jL9zfzTVSwY"],
} as const;

export type PhotoKey = keyof typeof PHOTOS;

export function photo(key: PhotoKey, width = 800) {
  return `https://images.unsplash.com/photo-${PHOTOS[key][0]}?auto=format&fit=crop&w=${width}&q=70`;
}

/** product type (art key) → photo */
const BY_ART: Record<string, PhotoKey> = {
  dashcam: "dashcam", camera: "dashcam", sensor: "dashcam",
  screen: "carplay", phone: "carplay", charger: "carplay",
  seat: "leather", mats: "leather", steering: "leather", perfume: "leather", organizer: "leather",
  foglight: "headlights", bulb: "headlights", lightbar: "headlights2", ambient: "headlights2",
  bottle: "polishing", polisher: "polishing", spray: "washing", cloth: "washing", vacuum: "interiorClean",
  tint: "heroStudio", shield: "heroStudio", cover: "heroNight", roofrack: "heroDesert", step: "desertSuv", mudflap: "desertSuv",
  oil: "mechanic", filter: "mechanic", wiper: "wetRoad", battery: "mechanic", brake: "mechanic", inflator: "desertSuv",
};

export const CATEGORY_PHOTO: Record<string, PhotoKey> = {
  interior: "leather", electronics: "dashcam", lighting: "headlights", "car-care": "polishing", exterior: "desertSuv", maintenance: "mechanic",
};

export function productPhoto(art: string | undefined, category: string, width = 600, image?: string) {
  if (image) return image;
  return photo(BY_ART[art ?? ""] ?? CATEGORY_PHOTO[category] ?? "heroStudio", width);
}
