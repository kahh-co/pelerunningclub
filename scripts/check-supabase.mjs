#!/usr/bin/env node
/**
 * Memeriksa koneksi Supabase untuk proyek ini:
 *   - environment variable sudah terisi,
 *   - project URL bisa dihubungi,
 *   - semua tabel dari supabase/setup.sql sudah ada dan bisa diakses
 *     memakai service role key,
 *   - bucket Storage `media` sudah ada dan publik.
 *
 * Pemakaian: npm run supabase:check
 */
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd(), true);

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const anonKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  ""
).trim();
const serviceKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_SECRET_KEY ??
  ""
).trim();
const bucket = (process.env.SUPABASE_STORAGE_BUCKET ?? "").trim() || "media";

const TABLES = [
  "media",
  "gallery_items",
  "documentation",
  "documentation_photos",
  "run_sessions",
];

let failed = false;

function fail(message) {
  failed = true;
  console.log(`❌ ${message}`);
}

function ok(message) {
  console.log(`✅ ${message}`);
}

function mask(value) {
  if (!value) return "(kosong)";
  if (value.length <= 12) return `${value.slice(0, 3)}… (panjang ${value.length})`;
  return `${value.slice(0, 8)}…${value.slice(-4)} (panjang ${value.length})`;
}

console.log("\nPemeriksaan koneksi Supabase Pelerun Club\n");
console.log(`NEXT_PUBLIC_SUPABASE_URL       : ${url || "(kosong)"}`);
console.log(`NEXT_PUBLIC_SUPABASE_ANON_KEY  : ${mask(anonKey)}`);
console.log(`SUPABASE_SERVICE_ROLE_KEY      : ${mask(serviceKey)}`);
console.log(`SUPABASE_STORAGE_BUCKET        : ${bucket}\n`);

if (!url) {
  fail("NEXT_PUBLIC_SUPABASE_URL belum diisi di .env.local.");
} else {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") {
      fail(`NEXT_PUBLIC_SUPABASE_URL harus https:// (sekarang ${parsed.protocol}).`);
    } else if (!parsed.hostname.endsWith(".supabase.co") && parsed.hostname !== "localhost") {
      console.log(
        `ℹ️  Host ${parsed.hostname} bukan *.supabase.co — pastikan ini URL project Supabase yang benar.`,
      );
    }
  } catch {
    fail("NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid.");
  }
}

if (!anonKey) {
  fail(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY (atau NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) belum diisi.",
  );
} else if (anonKey === serviceKey) {
  fail("NEXT_PUBLIC_SUPABASE_ANON_KEY tidak boleh sama dengan service role key.");
}

if (!serviceKey) {
  fail("SUPABASE_SERVICE_ROLE_KEY (atau SUPABASE_SECRET_KEY) belum diisi.");
} else if (anonKey && serviceKey === anonKey) {
  fail("SUPABASE_SERVICE_ROLE_KEY tidak boleh sama dengan anon key.");
}

if (url && anonKey && serviceKey) {
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("Tabel database:");
  for (const table of TABLES) {
    // Pakai GET (bukan HEAD) supaya PostgREST benar-benar mengembalikan error
    // PGRST205 saat tabel belum ada.
    const { error } = await supabase.from(table).select("id").limit(1);
    if (error) {
      const message = String(error.message ?? error);
      if (/does not exist|could not find the table|schema cache/i.test(message)) {
        fail(`${table}: tabel belum ada — jalankan supabase/setup.sql di SQL Editor.`);
      } else if (/Invalid API key|JWT|apikey/i.test(message)) {
        fail(`${table}: ${message} — periksa kembali service role key.`);
      } else {
        fail(`${table}: ${message}`);
      }
    } else {
      ok(`${table}: ok`);
    }
  }

  console.log("\nStorage:");
  const { data: bucketData, error: bucketError } = await supabase.storage.getBucket(bucket);
  if (bucketError) {
    if (/bucket not found/i.test(bucketError.message)) {
      fail(
        `Bucket "${bucket}" belum ada — jalankan supabase/setup.sql (atau buat bucket publik bernama "${bucket}").`,
      );
    } else {
      fail(`Gagal memeriksa bucket "${bucket}": ${bucketError.message}`);
    }
  } else {
    const info = bucketData;
    ok(`Bucket "${bucket}" ditemukan (publik: ${info.public ? "ya" : "tidak"})`);
    if (!info.public) {
      fail(`Bucket "${bucket}" harus publik agar foto bisa tampil lewat URL publik.`);
    }
  }

  console.log("\nUji baca anon key (harus ditolak RLS):");
  const anon = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: anonError } = await anon.from("media").select("id").limit(1);
  if (anonError) {
    ok(`Anon key tidak bisa membaca tabel (RLS aktif): ${anonError.code ?? anonError.message}`);
  } else {
    console.log(
      "⚠️  Anon key bisa membaca tabel media tanpa RLS — pastikan supabase/setup.sql sudah dijalankan lengkap.",
    );
  }
}

console.log("");
if (failed) {
  console.log("Hasil: masih ada yang perlu diperbaiki (lihat tanda ❌ di atas).");
  process.exit(1);
}
console.log("Hasil: koneksi Supabase siap dipakai. 🎉");
