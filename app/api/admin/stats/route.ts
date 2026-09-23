import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { getAdminSession } from "@/lib/auth/jwt";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const stats = await TapriRepository.getStats();
    return NextResponse.json({ success: true, stats });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
