const rateLimitMap = new Map<string, number[]>()

/**
 * Utilitas Rate Limiting Sederhana (In-Memory) untuk Server Actions dan API Routes.
 * Mencegah serangan brute-force atau spam pada aksi-aksi krusial.
 * 
 * @param key Identifikator unik (misal: IP address, userId, nim)
 * @param limit Jumlah maksimal request yang diizinkan dalam rentang waktu
 * @param windowMs Rentang waktu dalam milidetik (misal: 60000 untuk 1 menit)
 * @returns boolean true jika diizinkan, false jika melebihi batas (rate limited)
 */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const timestamps = rateLimitMap.get(key) || []
  
  // Saring hanya timestamp yang berada dalam windowMs terakhir
  const recentTimestamps = timestamps.filter(t => now - t < windowMs)
  
  if (recentTimestamps.length >= limit) {
    return true // Terkena rate limit (dibatasi)
  }
  
  recentTimestamps.push(now)
  rateLimitMap.set(key, recentTimestamps)
  return false // Diizinkan
}
