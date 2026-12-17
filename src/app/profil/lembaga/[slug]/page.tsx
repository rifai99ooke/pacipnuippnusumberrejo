import Link from 'next/link'
import { supabase, getStorageUrl } from '@/lib/supabase'

export const revalidate = 60
export const dynamic = 'force-dynamic'

export default async function LembagaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  // Ambil info lembaga dari database
  const { data: lembaga } = await supabase
    .from('departemen')
    .select('*')
    .eq('slug', slug)
    .eq('tipe', 'lembaga')
    .single()

  if (!lembaga) return <div className="p-20 text-center text-gray-500">Lembaga tidak ditemukan.</div>

  const { data: anggota } = await supabase
    .from('pengurus')
    .select('*')
    .eq('departemen', slug)
    .eq('aktif', true)
    .order('urutan')

  const list     = anggota || []
  const warna    = lembaga.warna || '#15803d'

  // Pisahkan pimpinan dan anggota berdasarkan jabatan
  const pimpinan = list.filter((a: any) =>
    ['komandan', 'direktur', 'koor', 'sekretaris', 'bendahara', 'wakil'].some(k =>
      a.jabatan?.toLowerCase().includes(k)
    )
  )
  const members = list.filter((a: any) =>
    !['komandan', 'direktur', 'koor', 'sekretaris', 'bendahara', 'wakil'].some(k =>
      a.jabatan?.toLowerCase().includes(k)
    )
  )

  return (
    <>
      <section className="py-14 px-4" style={{ backgroundColor: warna }}>
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-white/70 mb-6">
            <Link href="/" className="hover:underline">Beranda</Link>
            <span>/</span>
            <Link href="/profil/struktur" className="hover:underline">Struktur</Link>
            <span>/</span>
            <span className="text-white font-medium">{lembaga.nama}</span>
          </nav>
          <p className="text-white/70 text-sm font-medium mb-1">Lembaga</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">{lembaga.nama}</h1>
          {lembaga.deskripsi && <p className="text-white/80">{lembaga.deskripsi}</p>}
        </div>
      </section>

      {/* Pimpinan */}
      {pimpinan.length > 0 && (
        <section className="py-10 bg-white border-b">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-xl font-bold text-gray-700 mb-6">Pimpinan Lembaga</h2>
            <div className="flex flex-wrap gap-4">
              {pimpinan.map((p: any) => {
                const fotoUrl = getStorageUrl('pengurus', p.foto)
                return (
                  <div key={p.id} className="flex items-center gap-4 bg-gray-50 rounded-xl px-5 py-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
                      {fotoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={fotoUrl} alt={p.nama} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-end justify-center overflow-hidden">
                          <svg viewBox="0 0 24 28" fill="none" className="w-4/5 text-gray-400" style={{ marginBottom: '-1px' }}>
                            <ellipse cx="12" cy="9" rx="5" ry="5.5" fill="currentColor" opacity="0.7"/>
                            <path d="M2 26c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="currentColor" opacity="0.5"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{p.nama}</p>
                      <p className="text-xs font-medium mt-0.5" style={{ color: warna }}>{p.jabatan}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Anggota */}
      {members.length > 0 && (
        <section className="py-10 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-xl font-bold text-gray-700 mb-8">
              Anggota <span className="text-sm font-normal text-gray-500">({members.length} orang)</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {members.map((a: any) => {
                const fotoUrl = getStorageUrl('pengurus', a.foto)
                return (
                  <div key={a.id} className="bg-white rounded-2xl p-5 shadow-sm text-center">
                    <div className="w-16 h-16 rounded-full mx-auto mb-3 overflow-hidden bg-gray-200">
                      {fotoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={fotoUrl} alt={a.nama} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-end justify-center overflow-hidden">
                          <svg viewBox="0 0 24 28" fill="none" className="w-4/5 text-gray-400" style={{ marginBottom: '-1px' }}>
                            <ellipse cx="12" cy="9" rx="5" ry="5.5" fill="currentColor" opacity="0.7"/>
                            <path d="M2 26c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="currentColor" opacity="0.5"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    <p className="font-semibold text-gray-900 text-sm">{a.nama}</p>
                    <p className="text-xs mt-1 font-medium text-green-600">{a.jabatan}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {list.length === 0 && (
        <div className="py-20 text-center text-gray-500 bg-gray-50">Belum ada data pengurus.</div>
      )}

      <div className="py-8 bg-gray-50 max-w-7xl mx-auto px-4">
        <Link href="/profil/struktur" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke Struktur
        </Link>
      </div>
    </>
  )
}
