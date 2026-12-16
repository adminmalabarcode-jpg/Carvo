import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Carvo — car accessories that fit",
    short_name: "Carvo",
    description: "Shop verified-fit car accessories from trusted UAE sellers.",
    start_url: "/home",
    display: "standalone",
    background_color: "#0b1220",
    theme_color: "#0b1220",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
