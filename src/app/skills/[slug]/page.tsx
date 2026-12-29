import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalogItemBySlug } from "@/lib/catalog/repository";
import { DetailPanel } from "@/components/detail-panel";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const item = await getCatalogItemBySlug("skill", slug);
  return { title: item?.name ?? "Skill not found", description: item?.short_description };
}
export default async function SkillDetailPage({ params }: Props) {
  const { slug } = await params; const item = await getCatalogItemBySlug("skill", slug);
  if (!item) notFound();
  return <DetailPanel item={item} />;
}
