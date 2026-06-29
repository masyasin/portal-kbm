"use client"

import { useState } from "react"
import Papa from "papaparse"
import { importStudents } from "@/server/actions/student"
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  AlertTriangle 
} from "lucide-react"

export default function ImportMahasiswaPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    importedCount?: number
    duplicateOrSkippedCount?: number
    errors?: string[]
  } | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setResult(null)
    }
  }

  const handleUpload = () => {
    if (!file) return

    setLoading(true)
    setResult(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const res = await importStudents(results.data)
          setResult(res)
        } catch (error) {
          console.error(error)
          setResult({
            success: false,
            message: "Gagal memproses data CSV. Silakan periksa kembali format file Anda."
          })
        } finally {
          setLoading(false)
        }
      },
      error: (error) => {
        console.error(error)
        setResult({
          success: false,
          message: "Gagal membaca file CSV: " + error.message
        })
        setLoading(false)
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold tracking-tight">
          <span className="text-aurora">Import</span> Buku Induk Mahasiswa
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Unggah file CSV berisi data mahasiswa untuk disinkronkan ke dalam Daftar Pemilih Tetap (DPT) Pemira.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Upload Card */}
        <div className="md:col-span-2 glass-card gradient-border rounded-2xl p-6 shadow-sm space-y-6">
          <div className="border-2 border-dashed border-muted rounded-xl p-8 text-center flex flex-col items-center justify-center bg-muted/5 hover:bg-muted/10 transition-colors">
            <Upload className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-sm font-semibold">Pilih File CSV</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Format yang didukung: .csv (Koma atau Titik Koma terpisah)
            </p>
            
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileChange}
              className="hidden" 
              id="csv-file-input"
            />
            <label 
              htmlFor="csv-file-input"
              className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-semibold transition-all hover:bg-muted cursor-pointer"
            >
              Cari File
            </label>
            
            {file && (
              <div className="mt-4 flex items-center gap-2 text-sm bg-primary/5 text-primary px-3 py-1.5 rounded-lg border border-primary/20">
                <FileSpreadsheet className="h-4 w-4" />
                <span className="font-semibold truncate max-w-[200px]">{file.name}</span>
                <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>
              </div>
            )}
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full h-10 inline-flex items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses & Mengimpor Data...
              </>
            ) : (
              "Mulai Import Data"
            )}
          </button>
        </div>

        {/* Requirements Card */}
        <div className="glass-card gradient-border rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-heading font-bold text-base flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-secondary-foreground px-2.5 py-1 text-xs font-semibold">
              <AlertTriangle className="h-3.5 w-3.5" />
              Wajib
            </span>
            Format CSV
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            File CSV Anda harus memiliki baris header pertama dengan nama kolom berikut (tidak sensitif huruf besar/kecil):
          </p>
          <ul className="text-xs space-y-2 bg-muted/30 p-3 rounded-lg border border-border font-mono text-foreground">
            <li>• <span className="font-bold">nim</span> (unik, misal: 2211470001)</li>
            <li>• <span className="font-bold">name</span> / <span className="font-bold">nama</span> (misal: Budi Santoso)</li>
            <li>• <span className="font-bold">jurusan</span> (misal: Teknik Informatika)</li>
            <li>• <span className="font-bold">fakultas</span> (misal: Sains dan Teknologi)</li>
            <li>• <span className="font-bold">angkatan</span> (misal: 2024)</li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Contoh baris isi:<br />
            <code className="bg-muted p-1 rounded font-mono text-[10px] block mt-1">
              2211470001,Budi Santoso,Teknik Informatika,Sains dan Teknologi,2024
            </code>
          </p>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div className={`rounded-2xl border p-6 shadow-sm ${result.success ? "bg-emerald-50/20 border-emerald-500/20" : "bg-destructive/5 border-destructive/20"}`}>
          <div className="flex items-start gap-3">
            {result.success ? (
              <CheckCircle className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
            )}

            <div className="space-y-2">
              <h3 className="font-heading font-bold text-lg text-foreground">
                {result.success ? "Proses Import Berhasil" : "Proses Import Gagal"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {result.message}
              </p>
              
              {result.success && (
                <div className="grid grid-cols-2 gap-4 max-w-sm mt-4 text-sm font-medium">
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/10">
                    <span className="text-xs text-muted-foreground block">Data Baru Di-import:</span>
                    <span className="font-heading text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{result.importedCount}</span>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg border border-border">
                    <span className="text-xs text-muted-foreground block">Dilewati (Sudah Ada):</span>
                    <span className="text-xl font-bold text-muted-foreground">{result.duplicateOrSkippedCount}</span>
                  </div>
                </div>
              )}

              {result.errors && result.errors.length > 0 && (
                <div className="mt-4">
                  <span className="text-xs font-bold text-destructive block mb-1">Beberapa Baris Error (Maks 10):</span>
                  <ul className="text-xs text-destructive/80 space-y-1 bg-destructive/5 border border-destructive/10 p-3 rounded-lg font-mono">
                    {result.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
