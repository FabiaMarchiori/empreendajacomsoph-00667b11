import sampleImage from "./imagem-teste.png?url";
import { imageBlob } from "./media";
import { getCatalogImage } from "./data";

export async function verifySupplierMediaPermission(): Promise<boolean> {
  return location.hostname === "deploy-preview-44--appempreendajacomsoph.netlify.app";
}

export async function loadSavedSupplierImage(id: number, kind: "logo" | "mockup", signal: AbortSignal): Promise<HTMLImageElement> {
  const path = getCatalogImage(id, kind);
  const blob = path?.startsWith("supplier-images/") ? await imageBlob(path) : undefined;
  const object = blob ? URL.createObjectURL(blob) : null;
  try {
    if (signal.aborted) throw new Error("Edição cancelada.");
    const image = new Image();
    image.src = object ?? sampleImage;
    await image.decode();
    if (signal.aborted) throw new Error("Edição cancelada.");
    return image;
  } finally {
    if (object) URL.revokeObjectURL(object);
  }
}
