import type { ReactNode } from "react";
import { Shell } from "@/store/chrome";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
