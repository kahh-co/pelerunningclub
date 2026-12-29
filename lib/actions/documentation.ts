"use server";

import { redirect } from "next/navigation";
import { checkModeratorAction } from "@/lib/actions/guard";
import {
  addDocumentationPhoto,
  clearDocumentationCover,
  createDocumentation,
  deleteDocumentation,
  moveDocumentationPhoto,
  removeDocumentationPhoto,
  removeDocumentationVideo,
  setDocumentationCover,
  setDocumentationCoverFromPhoto,
  setDocumentationVideo,
  updateDocumentation,
  updateDocumentationPhoto,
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
  docCoverFromPhotoSchema,
  docCoverUploadSchema,
  docIdSchema,
  docPhotoAddSchema,
  docPhotoMoveSchema,
  docPhotoRemoveSchema,
  docPhotoUpdateSchema,
  docVideoUploadSchema,
  documentationCreateSchema,
  documentationUpdateSchema,
  idSchema,
  validationMessages,
  type UploadReference,
} from "@/lib/validation";

function readDocumentationForm(formData: FormData) {
  return {
    type: String(formData.get("type") ?? ""),
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    date: String(formData.get("date") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    videoUrl: String(formData.get("videoUrl") ?? ""),
    isPublished: formData.get("isPublished") === "on",
  };
}

function firstFieldError(fieldErrors: Record<string, string>, fallback: string): string {
  return Object.values(fieldErrors)[0] ?? fallback;
}

export async function createDocumentationAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = readDocumentationForm(formData);
  const guard = await checkModeratorAction();
  if (guard) return formError(guard, undefined, raw);

  const parsed = documentationCreateSchema.safeParse(raw);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return formError(message, fieldErrors, raw);
  }

  let created: { id: string; slug: string };
  try {
    created = await createDocumentation(parsed.data);
  } catch (error) {
    console.error("[documentation] create:", error);
    return formError(
      describeError(error, "Gagal membuat dokumentasi."),
      undefined,
      raw,
    );
  }

  revalidatePublicContent();
  redirect(`/moderator/dokumentasi/${created.id}?baru=1`);
}

export async function updateDocumentationAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = {
    id: String(formData.get("id") ?? ""),
    ...readDocumentationForm(formData),
  };
  const guard = await checkModeratorAction();
  if (guard) return formError(guard, undefined, raw);

  const parsed = documentationUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return formError(message, fieldErrors, raw);
  }

  try {
    const slug = await updateDocumentation(parsed.data);
    revalidatePublicContent();
    return formSuccess("Perubahan dokumentasi tersimpan.", {
      ...parsed.data,
      slug,
    });
  } catch (error) {
    console.error("[documentation] update:", error);
    return formError(
      describeError(error, "Gagal menyimpan dokumentasi."),
      undefined,
      raw,
    );
  }
}

export async function deleteDocumentationAction(
  id: string,
): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return actionError("ID dokumentasi tidak valid.");

  try {
    await deleteDocumentation(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] delete:", error);
    return actionError(describeError(error, "Gagal menghapus dokumentasi."));
  }
}

export async function setDocumentationCoverAction(input: {
  documentationId: string;
  upload: UploadReference;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docCoverUploadSchema.safeParse(input);
  if (!parsed.success) return actionError("Data sampul tidak valid.");

  try {
    await setDocumentationCover(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] set cover:", error);
    return actionError(describeError(error, "Gagal menyimpan sampul."));
  }
}

export async function clearDocumentationCoverAction(
  documentationId: string,
): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docIdSchema.safeParse({ documentationId });
  if (!parsed.success) return actionError("ID dokumentasi tidak valid.");

  try {
    await clearDocumentationCover(parsed.data.documentationId);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] clear cover:", error);
    return actionError(describeError(error, "Gagal menghapus sampul."));
  }
}

export async function setDocumentationCoverFromPhotoAction(input: {
  documentationId: string;
  photoId: string;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docCoverFromPhotoSchema.safeParse(input);
  if (!parsed.success) return actionError("Data sampul tidak valid.");

  try {
    await setDocumentationCoverFromPhoto(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] cover from photo:", error);
    return actionError(describeError(error, "Gagal menjadikan foto sebagai sampul."));
  }
}

export async function addDocumentationPhotoAction(input: {
  documentationId: string;
  upload: UploadReference;
  alt: string;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docPhotoAddSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return actionError(firstFieldError(fieldErrors, message), fieldErrors);
  }

  try {
    await addDocumentationPhoto(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] add photo:", error);
    return actionError(describeError(error, "Gagal menyimpan foto dokumentasi."));
  }
}

export async function updateDocumentationPhotoAction(input: {
  documentationId: string;
  photoId: string;
  alt: string;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docPhotoUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return actionError(firstFieldError(fieldErrors, message), fieldErrors);
  }

  try {
    await updateDocumentationPhoto(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] update photo:", error);
    return actionError(describeError(error, "Gagal menyimpan deskripsi foto."));
  }
}

export async function moveDocumentationPhotoAction(input: {
  documentationId: string;
  photoId: string;
  direction: "up" | "down";
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docPhotoMoveSchema.safeParse(input);
  if (!parsed.success) return actionError("Permintaan urutan tidak valid.");

  try {
    await moveDocumentationPhoto(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] move photo:", error);
    return actionError(describeError(error, "Gagal mengubah urutan foto."));
  }
}

export async function removeDocumentationPhotoAction(input: {
  documentationId: string;
  photoId: string;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docPhotoRemoveSchema.safeParse(input);
  if (!parsed.success) return actionError("Data foto tidak valid.");

  try {
    await removeDocumentationPhoto(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] remove photo:", error);
    return actionError(describeError(error, "Gagal menghapus foto dokumentasi."));
  }
}

export async function setDocumentationVideoAction(input: {
  documentationId: string;
  upload: UploadReference;
}): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docVideoUploadSchema.safeParse(input);
  if (!parsed.success) return actionError("Data video tidak valid.");

  try {
    await setDocumentationVideo(parsed.data);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] set video:", error);
    return actionError(describeError(error, "Gagal menyimpan video dokumentasi."));
  }
}

export async function removeDocumentationVideoAction(
  documentationId: string,
): Promise<ActionResult<undefined>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = docIdSchema.safeParse({ documentationId });
  if (!parsed.success) return actionError("ID dokumentasi tidak valid.");

  try {
    await removeDocumentationVideo(parsed.data.documentationId);
    revalidatePublicContent();
    return actionOk();
  } catch (error) {
    console.error("[documentation] remove video:", error);
    return actionError(describeError(error, "Gagal menghapus video dokumentasi."));
  }
}
