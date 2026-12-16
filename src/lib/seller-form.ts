// Data the product form needs: categories and the car list for the fitment picker.
import { getCategories, getMakes, getModels, getVehicles } from "./catalog";

export async function formOptions() {
  const [categories, makes, models, vehicles] = await Promise.all([getCategories(), getMakes(), getModels(), getVehicles()]);
  return {
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
    makes: makes.map((m) => ({ id: m.id, name: m.name })),
    models: models.map((m) => ({ id: m.id, name: m.name, makeId: m.makeId })),
    vehicles: vehicles.map((v) => ({ id: v.id, modelId: v.modelId, year: v.year })),
  };
}
