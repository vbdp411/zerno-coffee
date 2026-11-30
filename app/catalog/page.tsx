import type { Metadata } from "next";
import { Catalog } from "@/components/catalog/Catalog";

export const metadata: Metadata = {
  title: "Каталог",
  description: "10 сортов свежей обжарки: фильтры по стране, обработке, степени обжарки и вкусовым нотам.",
  openGraph: { title: "Каталог · ЗЕРНО", description: "10 сортов свежей обжарки из 9 стран." },
};

export default function CatalogPage() {
  return <Catalog />;
}
