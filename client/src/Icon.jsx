import fileIcons from "./lib/fileIcons.js";

export default function Icon({ name = "file", ...props }) {
  const glyph = fileIcons[name];
  if (glyph)
    return (
      <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" {...props}>
        {glyph.soft && <path d={glyph.soft} opacity="0.2" />}
        <path d={glyph.solid} />
      </svg>
    );
  const symbols = {
    drive: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M3 14h18m-5 3h2" />
      </>
    ),
    trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />,
    chevron: <path d="m14 6-6 6 6 6" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    check: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    signout: <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    shared: (
      <>
        <circle cx="8" cy="8" r="3" />
        <circle cx="17" cy="9" r="2" />
        <path d="M2 21v-3a6 6 0 0 1 12 0v3m2-6a5 5 0 0 1 6 5" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
      </>
    ),
    admin: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z" />
        <path d="M9 12h6m-3-3v6" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {symbols[name]}
    </svg>
  );
}
