import type { RunSession } from "@/lib/types";

/**
 * Jadwal cadangan yang dipakai HANYA saat Supabase belum dikonfigurasi.
 * Setelah Supabase aktif, jadwal resmi dibaca dari tabel `run_sessions` dan
 * bisa diubah lewat Panel Moderator (/moderator/jadwal).
 */
export const fallbackSchedule: RunSession[] = [
  {
    id: "fallback-selasa-santuy",
    day: "Selasa",
    title: "Selasa Santuy",
    time: "06:00",
    distance: "4–5 KM",
    meetingPoint: "Danau Sunter",
  },
  {
    id: "fallback-kamis-ngebut",
    day: "Kamis",
    title: "Ngebut tipis2",
    time: "06:00",
    distance: "5–6 KM",
    meetingPoint: "Velodrome Jakarta Timur",
  },
  {
    id: "fallback-minggu-panjang",
    day: "Minggu",
    title: "Long Run + Ngopi",
    time: "05:30",
    distance: "8–10 KM",
    meetingPoint: "Rumah Labib -> CFD Sudirman",
  },
];
