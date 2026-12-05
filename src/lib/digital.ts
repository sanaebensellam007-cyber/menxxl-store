// Digital delivery. Map a product handle to the files a buyer gets after paying.
// Upload the files in /admin/media first, then put their file keys here.
// Every paid order containing the product gets its own private download links
// (valid DOWNLOAD_LINK_DAYS days, DOWNLOAD_LINK_MAX downloads each).
//
// Example:
//   "printable-why-cards": [{ key: "products/why-cards-printable.pdf", label: "Why Cards (printable PDF)" }],
export const DIGITAL_FILES: Record<string, { key: string; label: string }[]> = {};
