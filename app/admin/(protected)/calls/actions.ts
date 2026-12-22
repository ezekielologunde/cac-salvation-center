"use server";

import { requireAdmin } from "@/lib/supabase/require-admin";
import { revalidatePath } from "next/cache";

async function setHandled(id: string, handled: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("calls").update({ handled }).eq("id", id);
  if (error) {
    console.error("[calls] setHandled failed:", error.message);
    throw new Error("Could not update the call. Please try again.");
  }
  revalidatePath("/admin/calls");
}

export async function markCallHandled(id: string) {
  await setHandled(id, true);
}

export async function markCallUnhandled(id: string) {
  await setHandled(id, false);
}
