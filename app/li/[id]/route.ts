import { imageResponse } from "@/lib/dataurl";
import { getSite } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return imageResponse((await getSite()).links.find((l) => l.id === id)?.image);
}
