"use server";

import { checkModeratorAction } from "@/lib/actions/guard";
import {
  createScheduleItem,
  deleteScheduleItem,
  moveScheduleItem,
  updateScheduleItem,
} from "@/lib/data/admin";
import {
  actionError,
  actionOk,
  describeError,
  formError,
  formSuccess,
  type ActionResult,
  type FormState,
} from "@/lib/forms";
import { revalidatePublicContent } from "@/lib/revalidate";
import {
  idSchema,
  moveSchema,
  scheduleCreateSchema,
  scheduleUpdateSchema,
  validationMessages,
} from "@/lib/validation";

function readScheduleForm(formData: FormData) {
  return {
    day: String(formData.get("day") ?? ""),
    title: String(formData.get("title") ?? ""),
    time: String(formData.get("time") ?? ""),
    distance: String(formData.get("distance") ?? ""),
    meetingPoint: String(formData.get("meetingPoint") ?? ""),
    mapsUrl: String(formData.get("mapsUrl") ?? ""),
    isPublished: formData.get("isPublished") === "on",
  };
}

export async function createScheduleAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = readScheduleForm(formData);
  const guard = await checkModeratorAction();
  if (guard) return formError(guard, undefined, raw);

  const parsed = scheduleCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return formError(message, fieldErrors, raw);
  }

  try {
    await createScheduleItem(parsed.data);
    revalidatePublicContent();
    return formSuccess("Sesi lari baru ditambahkan.");
  } catch (error) {
    console.error("[schedule] create:", error);
    return formError(
      describeError(error, "Gagal menambah jadwal."),
      undefined,
      raw,
    );
  }
}

export async function updateScheduleAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    id: String(formData.get("id") ?? ""),
    ...readScheduleForm(formData),
  };
  const guard = await checkModeratorAction();
  if (guard) return formError(guard, undefined, raw);

  const parsed = scheduleUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return formError(message, fieldErrors, raw);
  }

  try {
    await updateScheduleItem(parsed.data);
    revalidatePublicContent();
    return formSuccess("Jadwal tersimpan.", parsed.data);
  } catch (error) {
    console.error("[schedule] update:", error);
    return formError(
      describeError(error, "Gagal menyimpan jadwal."),
      undefined,
      raw,
    );
  }
}

export async function deleteScheduleAction(
  id: string,
): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return actionError("ID jadwal tidak valid.");

  try {
    await deleteScheduleItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[schedule] delete:", error);
    return actionError(describeError(error, "Gagal menghapus jadwal."));
  }
}

export async function moveScheduleAction(input: {
  id: string;
  direction: "up" | "down";
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return actionError("Permintaan urutan tidak valid.");

  try {
    await moveScheduleItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[schedule] move:", error);
    return actionError(describeError(error, "Gagal mengubah urutan jadwal."));
  }
}
