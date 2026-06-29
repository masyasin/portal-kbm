import { z } from "zod"

export const budgetItemSchema = z.object({
  name: z.string().min(1, "Nama item wajib diisi."),
  qty: z.coerce.number().int().min(1, "Qty minimal 1."),
  unitPrice: z.coerce.number().int().min(0, "Harga satuan tidak valid."),
})

export const budgetSchema = z.object({
  title: z.string().min(3, "Judul RAB minimal 3 karakter."),
  period: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  ratifierOrganizationId: z.string().min(1, "Lembaga pengesah (DEMA) wajib dipilih."),
  items: z.array(budgetItemSchema).min(1, "Minimal satu item anggaran."),
})
