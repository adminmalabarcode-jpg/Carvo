import { cookies } from "next/headers";
import { getMakes, getModels, getVehicle, getVehicles, VEHICLE_COOKIE } from "@/lib/catalog";
import { VehiclePicker } from "./picker";

export const metadata = { title: "Add your vehicle — Souq Auto" };

export default async function VehiclePage() {
  const jar = await cookies();
  const [makes, models, vehicles, current] = await Promise.all([
    getMakes(),
    getModels(),
    getVehicles(),
    getVehicle(jar.get(VEHICLE_COOKIE)?.value),
  ]);
  return <VehiclePicker makes={makes} models={models} vehicles={vehicles} current={current} />;
}
