export * from "@/store/ui-real";
// Payment icons: the store's enabled payment methods from Shopify (Liquid renders them into #uf-payicons).
const MARK = "UFPAYMARK";
function icons(): string {
  if (typeof document === "undefined") return MARK;
  const t = document.getElementById("uf-payicons") as HTMLTemplateElement | null;
  return t ? t.innerHTML.trim() : "";
}
export function PayIcons() {
  return <div className="mx-pay" aria-label="Accepted payment methods" dangerouslySetInnerHTML={{ __html: icons() }} />;
}
