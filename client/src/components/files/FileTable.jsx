const COLUMNS = [
  ["name", "Name"],
  ["type", "Type", "type-column"],
  ["size", "Size", "size-column"],
  ["createdAt", "Uploaded", "modified-column"],
];

export default function FileTable({ label, sort, onSort, children, bodyKey }) {
  return (
    <table className="files-table" aria-label={label}>
      <thead>
        <tr>
          {COLUMNS.map(([key, name, className]) => {
            const direction = sort?.key === key ? sort.direction : undefined;
            return (
              <th key={key} scope="col" className={className} aria-sort={direction}>
                <button
                  type="button"
                  className="sort-button"
                  onClick={() =>
                    onSort({
                      key,
                      direction: direction === "ascending" ? "descending" : "ascending",
                    })
                  }
                >
                  {name}
                  <span className="sort-arrow" aria-hidden="true">
                    {direction === "descending" ? "↓" : "↑"}
                  </span>
                </button>
              </th>
            );
          })}
          <th scope="col" className="actions-column">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      {/* A new folder gets a new body, which replays the fade. */}
      <tbody key={bodyKey}>{children}</tbody>
    </table>
  );
}
