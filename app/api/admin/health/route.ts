import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const health = await TapriRepository.getDetailedHealth();
    return NextResponse.json({ success: true, health });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Health check failed" },
      { status: 500 }
    );
  }
}
