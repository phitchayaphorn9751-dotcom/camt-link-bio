import { imageResponse } from "@/lib/dataurl";
import { getSite } from "@/lib/store";

export async function GET() {
  return imageResponse((await getSite()).profile.avatar);
}
