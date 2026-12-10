import { configuration } from "@/lib/server";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(configuration(), {
    headers: { "Cache-Control": "no-store" },
  });
}
