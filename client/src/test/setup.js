import "@testing-library/jest-dom/vitest";
import { beforeEach } from "vitest";

beforeEach(() => localStorage.clear());

if (globalThis.HTMLDialogElement) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
}
