// Inline icons (no icon library). Decorative by default: aria-hidden.
type P = { size?: number; className?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const MenuIcon = ({ size = 24, className }: P) => (<svg {...base(size)} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const CloseIcon = ({ size = 24, className }: P) => (<svg {...base(size)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const BagIcon = ({ size = 24, className }: P) => (<svg {...base(size)} className={className}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const ArrowIcon = ({ size = 20, className }: P) => (<svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const PlusIcon = ({ size = 18, className }: P) => (<svg {...base(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>);
export const CheckIcon = ({ size = 18, className }: P) => (<svg {...base(size)} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const WaIcon = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className ?? "wa-glyph"}>
    <path fill="currentColor" d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01zm-7.01 15.24a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.22 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z" />
  </svg>
);

// Retail line icons (one stroke style, 24px grid). Used by the trust row, help strip, header and footer.
const line = (size: number) => ({ ...base(size), strokeWidth: 1.6 });
export const ChevronIcon = ({ size = 20, className, dir = "right" }: P & { dir?: "left" | "right" }) => (<svg {...base(size)} className={className}><path d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} /></svg>);
export const StarLineIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg>);
export const AwardIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><circle cx="12" cy="9" r="5.5" /><path d="M9 13.8L7.5 21l4.5-2.5 4.5 2.5-1.5-7.2" /><path d="M9.8 9l1.5 1.5 2.9-3" /></svg>);
export const LabIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M9.5 3h5M10.5 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5.5-10V3" /><path d="M7.5 15h9" /></svg>);
export const TruckIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.2V16h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>);
export const WalletIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5h11.5V7.5" /><path d="M16 12.5h4.5v3H16a1.5 1.5 0 0 1 0-3z" /></svg>);
export const ChatIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 12z" /><path d="M8.5 11h7M8.5 14h4.5" /></svg>);
export const RxIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M6 3.5h9l3.5 3.5v13.5H6z" /><path d="M9.5 9.5v6M9.5 9.5h2.2a1.6 1.6 0 0 1 0 3.2H9.5M11.2 12.7l3.3 3.3M14.5 12.7l-3.3 3.3" /></svg>);
export const HelpIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 17h.01" /></svg>);
export const BoxIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M3.5 7.5L12 3.5l8.5 4v9L12 20.5l-8.5-4z" /><path d="M3.5 7.5L12 11.5l8.5-4M12 11.5v9" /></svg>);
export const GlassesIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><circle cx="6.5" cy="14" r="3.7" /><circle cx="17.5" cy="14" r="3.7" /><path d="M10.2 13.3a2.4 2.4 0 0 1 3.6 0M2.8 13l1.4-6M21.2 13l-1.4-6" /></svg>);
export const PauseIcon = ({ size = 16, className }: P) => (<svg {...base(size)} className={className}><path d="M9 6v12M15 6v12" /></svg>);
export const PlayIcon = ({ size = 16, className }: P) => (<svg {...base(size)} className={className}><path d="M8 5.5v13l10-6.5z" /></svg>);
export const ShieldIcon = ({ size = 28, className }: P) => (<svg {...line(size)} className={className}><path d="M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z" /><path d="M8.8 12l2.3 2.3 4.2-4.3" /></svg>);
