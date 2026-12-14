/// <reference types="vite/client" />

declare module "pdfjs-dist/legacy/build/pdf.mjs" {
  export { getDocument, GlobalWorkerOptions, InvalidPDFException, PasswordException } from "pdfjs-dist";
}
