import type { Category } from "@/lib/types";

type P = { size?: number; color?: string; className?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true as const });

export const IconBack = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconSearch = ({ size = 18, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const IconHome = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" /></svg>
);
export const IconGrid = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8"><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>
);
export const IconBox = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M4 7l8-4 8 4v10l-8 4-8-4z" /><path d="M4 7l8 4 8-4M12 11v10" /></svg>
);
export const IconUser = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);
export const IconCheck = ({ size = 14, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="3" strokeLinecap="round"><path d="M5 12l5 5 9-10" /></svg>
);
export const IconCheckCircle = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>
);
export const IconHeart = ({ size = 20, color = "currentColor", fill = false }: P & { fill?: boolean }) => (
  <svg {...base(size)} fill={fill ? "currentColor" : "none"} stroke={color} strokeWidth="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
);
export const IconWrench = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z" /></svg>
);

export function CategoryIcon({ icon, size = 26, color = "var(--c-fg)" }: { icon: Category["icon"]; size?: number; color?: string }) {
  const s = { ...base(size), stroke: color, strokeWidth: 1.7, strokeLinecap: "round" as const };
  switch (icon) {
    case "interior":
      return <svg {...s}><rect x="5" y="3" width="14" height="18" rx="4" /><path d="M8 8h8M8 12h8" /></svg>;
    case "electronics":
      return <svg {...s}><rect x="3" y="6" width="14" height="12" rx="2" /><path d="m17 10 4-2v8l-4-2" /></svg>;
    case "lighting":
      return <svg {...s}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" /></svg>;
    case "care":
      return <svg {...s}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /></svg>;
    case "exterior":
      return <svg {...s}><path d="M3 15l2-5 4-3h6l4 3 2 5v3H3z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg>;
    default:
      return <svg {...s}><path d="M12 8v4l3 2" /><circle cx="12" cy="12" r="9" /></svg>;
  }
}
export const IconStore = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5 11v9h14v-9M10 20v-5h4v5" /></svg>
);
export const IconTag = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></svg>
);
export const IconPlus = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
);
export const IconCamera = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const IconX = ({ size = 16, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconWallet = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /><path d="M4 7l11-3v3M16 13.5h2" /></svg>
);
export const Star = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="flex-none text-gold"><path fill="currentColor" d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.500l-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z" /></svg>
);
export const IconPin = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8"><path d="M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
);
export const IconNext = ({ size = 18, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
);
export const IconTruck = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinejoin="round"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" /><circle cx="7.5" cy="17.5" r="2" /><circle cx="17.5" cy="17.500" r="2" /></svg>
);
export const IconOut = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" /></svg>
);
export const IconMinus = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14" /></svg>
);
export const IconFile = ({ size = 20, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" /></svg>
);
export const IconBag = ({ size = 22, color = "currentColor" }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1" /></svg>
);
