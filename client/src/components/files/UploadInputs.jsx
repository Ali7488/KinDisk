export default function UploadInputs({ fileInput, folderInput, onFiles }) {
  function change(event) {
    onFiles(event.target.files);
    event.target.value = "";
  }
  return (
    <>
      <input
        ref={fileInput}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose files"
        type="file"
        multiple
        onChange={change}
      />
      <input
        ref={folderInput}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose folder"
        type="file"
        webkitdirectory=""
        multiple
        onChange={change}
      />
    </>
  );
}
