export type Make = { id: string; name: string };
export type Model = { id: string; makeId: string; name: string };
export type Vehicle = {
  id: string;
  modelId: string;
  year: number;
  variant: string; // engine / trim, e.g. "3.5L V6 · GXR"
};

export type Category = {
  slug: string;
  name: string;
  icon: "interior" | "electronics" | "lighting" | "care" | "exterior" | "maintenance";
};

export type Seller = {
  id: string;
  name: string;
  emirate: string;
  rating: number;
  initials: string;
};

/** fitment: "universal", or a list of vehicle ids the seller verified */
export type Fitment = { kind: "universal" } | { kind: "vehicles"; vehicleIds: string[]; verified: boolean };

export type Product = {
  id: string;
  sellerId: string;
  categorySlug: string;
  subcategory: string;
  art?: string; // illustration key for the product picture
  image?: string; // the seller's own photo, when uploaded
  name: string;
  sku: string;
  priceAed: number;
  compareAtAed?: number;
  rating: number;
  reviews: number;
  stock: number;
  installAed?: number; // installation add-on at the seller's shop
  fitment: Fitment;
  description: string;
};

export type FitStatus = "verified" | "universal" | "no-fit" | "unknown";

export type CartLine = { productId: string; qty: number; install: boolean };
