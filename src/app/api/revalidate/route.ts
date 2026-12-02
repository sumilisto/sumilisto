import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/actions/auth";
import { isValidBearerSecret } from "@/lib/security/tokens";
import { createSafeErrorResponse } from "@/lib/security/errors";

export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    const isBearerValid = isValidBearerSecret(
      request.headers.get("authorization"),
      process.env.REVALIDATE_SECRET
    );

    if (!isAuth && !isBearerValid) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    revalidateTag("products");
    revalidateTag("bcv");
    revalidatePath("/", "layout");
    revalidatePath("/(store)", "layout");
    return NextResponse.json({
      revalidated: true,
      message: "Caché de catálogo Supabase y BCV limpiado exitosamente",
      now: new Date().toISOString(),
    });
  } catch (err) {
    return createSafeErrorResponse(err, "No se pudo revalidar la caché.", 500);
  }
}
