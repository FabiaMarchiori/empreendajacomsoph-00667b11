/// <reference types="vite/client" />

declare module "pdfjs-dist/legacy/build/pdf.mjs" {
  export { getDocument, GlobalWorkerOptions, PDFDataRangeTransport, InvalidPDFException, PasswordException } from "pdfjs-dist";
}
