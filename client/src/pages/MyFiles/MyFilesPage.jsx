import FileBrowser from "../../components/files/FileBrowser.jsx";

export default function MyFilesPage({ items, loading, error, ...browser }) {
  return (
    <>
      {error && (
        <p className="field-error" role="alert">
          Could not load your files: {error}
        </p>
      )}
      <FileBrowser
        {...browser}
        items={items}
        title="My files"
        loading={loading}
        unavailable={Boolean(error)}
      />
    </>
  );
}
