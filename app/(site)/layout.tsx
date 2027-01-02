import type { ReactNode } from "react";
import { Casca } from "../partes/casca";

export default function LayoutDoSite({ children }: { children: ReactNode }) {
  return <Casca>{children}</Casca>;
}
