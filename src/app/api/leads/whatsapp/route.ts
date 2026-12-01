import { NextResponse, type NextRequest } from "next/server";
import { fonte } from "@/lib/db/fonte";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Marca que a pessoa seguiu para o WhatsApp (best effort, chamado por sendBeacon). */
export async function POST(req: NextRequest) {
  const id = await req
    .json()
    .then((c: { id?: unknown }) => (typeof c.id === "string" ? c.id : ""))
    .catch(() => "");
  if (!UUID.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    await fonte().rpc("marcar_lead_whatsapp", { p_id: id });
  } catch (e) {
    console.error("marcar_lead_whatsapp:", (e as Error).message);
  }
  return NextResponse.json({ ok: true });
}
