export default function Icon({ name = "file", ...props }) {
  const symbols = {
    drive: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M3 14h18m-5 3h2" />
      </>
    ),
    folder: <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z" />,
    file: (
      <>
        <path d="M6 3h8l4 4v14H6Z" />
        <path d="M14 3v5h4" />
      </>
    ),
    document: (
      <>
        <path d="M6 3h12v18H6Z" />
        <path d="M9 8h6m-6 4h6m-6 4h4" />
      </>
    ),
    pdf: (
      <>
        <path d="M6 3h12v18H6Z" />
        <path d="m8 15 4-8 4 8m-7-3h6" />
      </>
    ),
    text: (
      <>
        <path d="M6 3h12v18H6Z" />
        <path d="M8 8h8m-4 0v9m-3 0h6" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8" cy="9" r="1.5" />
        <path d="m4 18 6-5 4 3 3-3 4 4" />
      </>
    ),
    audio: (
      <>
        <path d="M9 17V5l10-2v12M9 8l10-2" />
        <ellipse cx="6" cy="18" rx="3" ry="2" />
        <ellipse cx="16" cy="16" rx="3" ry="2" />
      </>
    ),
    video: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m10 8 6 4-6 4Z" />
      </>
    ),
    spreadsheet: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M4 9h16M4 15h16M10 3v18" />
      </>
    ),
    archive: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M11 3v3h3v3h-3v3h3v3h-3v3" />
      </>
    ),
    code: (
      <>
        <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14" />
      </>
    ),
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
      {symbols[name] ?? symbols.file}
    </svg>
  );
}
