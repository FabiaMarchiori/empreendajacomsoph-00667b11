export interface SupplierContactData { Whatsapp?: string | null; Instagram_url?: string | null; Endereco?: string | null; }

/** Preserve the existing destinations, deriving links only from registered values. */
export function supplierContactLinks(supplier: SupplierContactData) {
  const phone = supplier.Whatsapp?.trim() ?? "";
  const digits = phone.replace(/\D/g, "");
  const whatsapp = /^\+?[\d\s().-]+$/.test(phone) && digits.length >= 8 && digits.length <= 15
    ? `https://wa.me/${digits}` : null;
  let instagram: string | null = null;
  const rawInstagram = supplier.Instagram_url?.trim();
  if (rawInstagram) {
    try {
      const url = new URL(rawInstagram);
      if (url.protocol === "https:" || url.protocol === "http:") instagram = rawInstagram;
    } catch { /* Missing or invalid URLs remain unavailable. */ }
  }
  const address = supplier.Endereco?.trim();
  return {
    whatsapp,
    instagram,
    map: address ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}` : null,
  };
}
