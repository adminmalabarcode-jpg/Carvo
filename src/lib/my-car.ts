import { cookies } from "next/headers";
import { describeVehicle, getVehicle, VEHICLE_COOKIE } from "./catalog";

/** The car chosen on this device, with its names. */
export async function myCar() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  if (!vehicle) return null;
  const label = await describeVehicle(vehicle);
  return { vehicle, label, short: `${label.model} ${label.year}` };
}
