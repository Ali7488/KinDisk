import "@testing-library/jest-dom/vitest";

if (globalThis.HTMLDialogElement) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
}
