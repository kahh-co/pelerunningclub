"use server";

import { checkModeratorAction } from "@/lib/actions/guard";
import {
  createGalleryItem,
  deleteGalleryItem,
  moveGalleryItem,
  updateGalleryItem,
} from "@/lib/data/admin";
import {
  actionError,
  actionOk,
  describeError,
  type ActionResult,
} from "@/lib/forms";
import { revalidatePublicContent } from "@/lib/revalidate";
import {
  galleryCreateSchema,
  galleryUpdateSchema,
  idSchema,
  moveSchema,
  validationMessages,
  type UploadReference,
} from "@/lib/validation";

export async function createGalleryItemAction(input: {
  upload: UploadReference;
  alt: string;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = galleryCreateSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return actionError(Object.values(fieldErrors)[0] ?? message, fieldErrors);
  }

  try {
    await createGalleryItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[gallery] create:", error);
    return actionError(describeError(error, "Gagal menyimpan foto ke galeri."));
  }
}

export async function updateGalleryItemAction(input: {
  id: string;
  alt: string;
  isPublished: boolean;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = galleryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return actionError(Object.values(fieldErrors)[0] ?? message, fieldErrors);
  }

  try {
    await updateGalleryItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[gallery] update:", error);
    return actionError(describeError(error, "Gagal menyimpan perubahan galeri."));
  }
}

export async function deleteGalleryItemAction(
  id: string,
): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return actionError("ID galeri tidak valid.");

  try {
    await deleteGalleryItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[gallery] delete:", error);
    return actionError(describeError(error, "Gagal menghapus foto galeri."));
  }
}

export async function moveGalleryItemAction(input: {
  id: string;
  direction: "up" | "down";
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return actionError("Permintaan urutan tidak valid.");

  try {
    await moveGalleryItem(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[gallery] move:", error);
    return actionError(describeError(error, "Gagal mengubah urutan galeri."));
  }
}
