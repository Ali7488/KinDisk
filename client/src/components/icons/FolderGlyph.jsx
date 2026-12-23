// Our own drawings: an empty folder stands open, one with something in it is closed over paper.
export default function FolderGlyph({ empty, ...props }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" data-empty={empty} {...props}>
      {empty ? (
        <>
          <path
            opacity="0.45"
            d="M24 56a16 16 0 0 1 16-16h52l32 28h84a16 16 0 0 1 16 16v20H64l-40 92Z"
          />
          <path d="M66 108h172a8 8 0 0 1 8 11l-32 88a14 14 0 0 1-13 9H30Z" />
        </>
      ) : (
        <>
          <path opacity="0.55" d="M24 56a16 16 0 0 1 16-16h52l32 28h92a16 16 0 0 1 16 16v100H24Z" />
          <rect x="40" y="72" width="176" height="96" rx="8" fill="#fff" />
          <rect x="24" y="128" width="208" height="88" rx="16" />
        </>
      )}
    </svg>
  );
}
