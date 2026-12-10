import { notFound } from "next/navigation";
import { Vitrine } from "./vitrine";

/** Vitrine do design system: só existe no `npm run dev`. Em produção, 404. */
export default function UiKitPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Vitrine />;
}
