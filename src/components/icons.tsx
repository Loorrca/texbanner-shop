/**
 * Line and solid icons used across the site, drawn in the style of the brand mockup.
 * Plain SVG, no hooks: usable from server and client components alike.
 */
type P = { className?: string };

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function star(cx: number, cy: number, R: number, r = R * 0.42, rot = -90) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = ((rot + i * 36) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    return `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

export const ArrowIcon = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={`${className} rtl:-scale-x-100`} {...line} strokeWidth="2.4" aria-hidden>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const ChevronDown = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2.6" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const MenuIcon = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2.2" aria-hidden>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export const CloseIcon = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2.2" aria-hidden>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const MailIcon = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v.3l-10 6.1L2 6.8z" />
    <path d="M2 9.1v8.4A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5V9.1l-9.48 5.78a1 1 0 0 1-1.04 0z" />
  </svg>
);

export const PhoneIcon = ({ className = "h-7 w-7" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);

export const PinIcon = ({ className = "h-7 w-7" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.3 6.2 11.6 6.8 12.2a1 1 0 0 0 1.4 0c.6-.6 6.8-6.9 6.8-12.2A7.5 7.5 0 0 0 12 2Zm0 10.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z" />
  </svg>
);

/** Generic speech-bubble icon for the WhatsApp link (the link text names the service). */
export const ChatIcon = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2" aria-hidden>
    <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" />
    <path d="M9 9.5c.2 1.8 1.7 3.6 3.6 4.3l1.1-1 1.8.8" />
  </svg>
);

/** Generic "people" icon for the Facebook link (the link text names the service). */
export const PeopleIcon = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2" aria-hidden>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20" />
  </svg>
);

/* ----------------------------------------------------------- feature strip */

export const AwardIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="1.4" aria-hidden>
    <circle cx="12" cy="9" r="6.2" />
    <circle cx="12" cy="9" r="4.2" />
    <path d="m8.6 14.2-1.9 7 3.1-1.6 2.2 2.4 1.1-6.2" />
    <path d="m15.4 14.2 1.9 7-3.1-1.6" />
    <polygon points={star(12, 9.1, 2.3)} fill="currentColor" stroke="none" />
  </svg>
);

export const GearIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="1.4" aria-hidden>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3.2" />
  </svg>
);

export const FastTruckIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="1.4" aria-hidden>
    <path d="M9 5h8v10.5H9" />
    <path d="M17 8.5h3.2l2.3 3v4h-5.5" />
    <circle cx="11.5" cy="17" r="1.9" />
    <circle cx="19.2" cy="17" r="1.9" />
    <path d="M1.5 8h5.5M3 11h4.5M1.5 14h5" />
  </svg>
);

const HANDSHAKE = (
  <>
    <path d="m11 17 2 2a1 1 0 1 0 3-3" />
    <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
    <path d="m21 3 1 11h-2" />
    <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
    <path d="M3 4h8" />
  </>
);

export const HandshakeIcon = ({ className = "h-11 w-11", strokeWidth = 1.4 }: P & { strokeWidth?: number }) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth={strokeWidth} aria-hidden>
    {HANDSHAKE}
  </svg>
);

/* ---------------------------------------------------------- process steps */

export const PencilIcon = ({ className = "h-9 w-9" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.7 3.3a2.4 2.4 0 0 1 3.4 3.4L8.4 18.4l-4.6 1.2 1.2-4.6Z" />
    <path d="m14.6 5.4 3.4 3.4" stroke="#fff" strokeWidth="1.2" fill="none" />
    <path d="M17 19.5h1.6M19.6 19.5h.8" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </svg>
);

export const FabricIcon = ({ className = "h-9 w-9" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="1.7" aria-hidden>
    <rect x="3.5" y="3" width="17" height="16" rx="2.5" />
    <path d="M7 3v16" />
    <path d="M7 7c3 0 3-2 6-2s3 2 6 2M7 11c3 0 3-2 6-2s3 2 6 2M7 15c3 0 3-2 6-2s3 2 6 2" />
    <path d="M3.5 19c0 1.4 1.1 2 2.2 2H18" />
  </svg>
);

export const CheckCircleIcon = ({ className = "h-9 w-9" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} strokeWidth="2.2" aria-hidden>
    <circle cx="12" cy="12" r="9.5" />
    <path d="m7.8 12.3 2.9 2.9 5.6-6" />
  </svg>
);

export const SolidTruckIcon = ({ className = "h-9 w-9" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M9 6h8.5v9.5H9z" />
    <path d="M17.5 9h3l2.3 3v3.5h-5.3z" />
    <circle cx="11.6" cy="17" r="2" fill="#fff" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="19.6" cy="17" r="2" fill="#fff" stroke="currentColor" strokeWidth="1.6" />
    <path d="M1.5 8.5h5.5M3 11.5h4.5M1.5 14.5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M18.6 10.2h1.8l1.3 1.8h-3.1z" fill="#fff" />
  </svg>
);

/* ---------------------------------------------------------------- trust row */

const RED = "#d20a14";

export const RosetteIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path d="m7.6 13.5-2.4 7.4 3.2-1.2 2 2.6 1.6-6.4z" fill={RED} />
    <path d="m16.4 13.5 2.4 7.4-3.2-1.2-2 2.6-1.6-6.4z" fill={RED} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <circle key={i} cx={(12 + 7.2 * Math.cos(a)).toFixed(2)} cy={(9 + 7.2 * Math.sin(a)).toFixed(2)} r="1.6" fill={RED} />;
    })}
    <circle cx="12" cy="9" r="7.2" fill={RED} />
    <circle cx="12" cy="9" r="4.6" fill="none" stroke="#fff" strokeWidth="1" />
    <polygon points={star(12, 9.2, 2.9)} fill="#fff" />
  </svg>
);

export const RedHandshakeIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...line} stroke={RED} strokeWidth="2.2" aria-hidden>
    {HANDSHAKE}
  </svg>
);

export const StarIcon = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <polygon points={star(12, 12.6, 11, 4.6)} fill={RED} />
  </svg>
);

/** The Tunisian flag in a roundel. */
export const TunisiaRoundel = ({ className = "h-11 w-11" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    {/* Proportions taken from the reference roundel the user supplied */}
    <circle cx="12" cy="12" r="11.5" fill={RED} />
    <circle cx="12" cy="12" r="6.349" fill="#fff" />
    <circle cx="12" cy="12" r="4.747" fill={RED} />
    <circle cx="13.325" cy="12" r="3.863" fill="#fff" />
    <polygon points={star(13.28, 12, 2.803, 1.093, 180)} fill={RED} />
  </svg>
);
