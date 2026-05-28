"use client";

import Sidebar from "@/components/admin/Sidebar";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { motion } from "framer-motion";
import { History, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function RekomendasiPage() {
  const [histories, setHistories] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const getHistories = async () => {
    const q = query(
      collection(db, "recommendation_histories"),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setHistories(data);
  };

  useEffect(() => {
    getHistories();
  }, []);

  const filteredHistories = histories.filter((item) =>
    item.queryText?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "-";

    const date = timestamp.toDate();

    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <section className="ml-64 p-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <Sparkles size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">History Rekomendasi</h1>
              <p className="mt-1 text-slate-400">
                Menampilkan riwayat pengguna saat memakai sistem rekomendasi di
                halaman public.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Riwayat Rekomendasi</h2>
              <p className="mt-1 text-sm text-slate-400">
                Total history: {histories.length}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4">
              <Search size={18} className="text-slate-500" />
              <input
                type="text"
                placeholder="Cari query..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">Query</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Hasil</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>

              <tbody>
                {filteredHistories.length > 0 ? (
                  filteredHistories.map((item, index) => (
                    <tr key={item.id} className="border-t border-slate-800">
                      <td className="px-4 py-4 text-slate-400">
                        {index + 1}
                      </td>

                      <td className="px-4 py-4 font-medium">
                        {item.queryText}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-green-400">
                        {item.totalResult} berita
                      </td>

                      <td className="px-4 py-4 text-slate-400">
                        {formatDate(item.createdAt)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-slate-400"
                    >
                      Belum ada history rekomendasi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 grid gap-6">
          {filteredHistories.map((history) => (
            <div
              key={history.id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                  <History size={20} />
                </div>

                <div>
                  <h3 className="font-semibold">{history.queryText}</h3>
                  <p className="text-sm text-slate-400">
                    {formatDate(history.createdAt)}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400">
                    <tr>
                      <th className="px-4 py-3">No</th>
                      <th className="px-4 py-3">Judul Rekomendasi</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Similarity</th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.results?.map((result: any, index: number) => (
                      <tr key={index} className="border-t border-slate-800">
                        <td className="px-4 py-4 text-slate-400">
                          {index + 1}
                        </td>

                        <td className="px-4 py-4 font-medium">
                          {result.title}
                        </td>

                        <td className="px-4 py-4 text-slate-400">
                          {result.categoryName}
                        </td>

                        <td className="px-4 py-4 text-green-400">
                          {(result.similarity * 100).toFixed(0)}%
                        </td>
                      </tr>
                    ))}

                    {!history.results?.length && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-6 text-center text-slate-400"
                        >
                          Tidak ada detail hasil rekomendasi.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}