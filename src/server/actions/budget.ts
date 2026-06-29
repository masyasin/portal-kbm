"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { OrgRole, BudgetStatus } from "@prisma/client"
import { requireRole } from "@/lib/rbac"
import { getActiveOrgId } from "@/lib/workspace"
import { revalidatePath } from "next/cache"
import { notifyUsers } from "@/lib/notify"
import { budgetSchema } from "@/lib/validations/budget"

const PAE_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.PAE]
const PAL_ROLES = [OrgRole.SUPER_ADMIN, OrgRole.ORG_ADMIN, OrgRole.PAL]

async function getSession() {
  const session = await auth()
  if (!session?.user) throw new Error("Anda harus masuk terlebih dahulu.")
  return { userId: (session.user as any).id as string }
}

/** PAE: susun RAB (status DRAFT). */
export async function createBudget(input: unknown) {
  try {
    const { userId } = await getSession()
    const orgId = await getActiveOrgId(userId)
    if (!orgId) return { success: false, message: "Tidak ada workspace organisasi aktif." }
    await requireRole(userId, PAE_ROLES, orgId)

    const v = budgetSchema.safeParse(input)
    if (!v.success) return { success: false, message: v.error.issues[0].message }
    const { title, period, description, ratifierOrganizationId, items } = v.data

    // Pengesah harus DEMA (legislatif)
    const ratifier = await prisma.organization.findUnique({ where: { id: ratifierOrganizationId } })
    if (!ratifier || !["DEMA_UNIVERSITAS", "DEMA_FAKULTAS"].includes(ratifier.type)) {
      return { success: false, message: "Lembaga pengesah harus Dewan Mahasiswa (DEMA)." }
    }

    const computedItems = items.map((it) => ({
      name: it.name,
      qty: it.qty,
      unitPrice: it.unitPrice,
      amount: it.qty * it.unitPrice,
    }))
    const totalAmount = computedItems.reduce((s, it) => s + it.amount, 0)

    await prisma.budget.create({
      data: {
        title,
        period: period || null,
        description: description || null,
        totalAmount,
        status: BudgetStatus.DRAFT,
        organizationId: orgId,
        ratifierOrganizationId,
        createdById: userId,
        items: { create: computedItems },
      },
    })

    revalidatePath("/dashboard/anggaran")
    return { success: true, message: "RAB berhasil disimpan sebagai draf." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menyimpan RAB." }
  }
}

/** PAE: ajukan RAB ke DEMA (DRAFT/REVISI → DIAJUKAN). */
export async function submitBudget(budgetId: string) {
  try {
    const { userId } = await getSession()
    const budget = await prisma.budget.findUnique({ where: { id: budgetId } })
    if (!budget) return { success: false, message: "RAB tidak ditemukan." }
    await requireRole(userId, PAE_ROLES, budget.organizationId)

    if (budget.status !== BudgetStatus.DRAFT && budget.status !== BudgetStatus.REVISI) {
      return { success: false, message: "Hanya RAB draf/revisi yang bisa diajukan." }
    }

    await prisma.budget.update({ where: { id: budgetId }, data: { status: BudgetStatus.DIAJUKAN } })

    // Notifikasi ke PAL/admin DEMA pengesah
    const ratifiers = await prisma.membership.findMany({
      where: { orgId: budget.ratifierOrganizationId, role: { in: PAL_ROLES } },
      select: { userId: true },
    })
    await notifyUsers(
      ratifiers.map((r) => r.userId),
      {
        title: "RAB baru menunggu pengesahan",
        body: `"${budget.title}" diajukan untuk dibahas dan disahkan.`,
        link: "/dashboard/pengesahan-anggaran",
        type: "BUDGET",
      }
    )

    revalidatePath("/dashboard/anggaran")
    revalidatePath("/dashboard/pengesahan-anggaran")
    return { success: true, message: "RAB berhasil diajukan ke DEMA." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal mengajukan RAB." }
  }
}

/** PAL (DEMA): sahkan / tolak / minta revisi. */
export async function reviewBudget(
  budgetId: string,
  action: "SAHKAN" | "TOLAK" | "REVISI",
  note?: string
) {
  try {
    const { userId } = await getSession()
    const budget = await prisma.budget.findUnique({ where: { id: budgetId } })
    if (!budget) return { success: false, message: "RAB tidak ditemukan." }
    // Hanya DEMA pengesah yang berwenang
    await requireRole(userId, PAL_ROLES, budget.ratifierOrganizationId)

    if (budget.status !== BudgetStatus.DIAJUKAN) {
      return { success: false, message: "Hanya RAB berstatus DIAJUKAN yang bisa diproses." }
    }

    const statusMap = {
      SAHKAN: BudgetStatus.DISAHKAN,
      TOLAK: BudgetStatus.DITOLAK,
      REVISI: BudgetStatus.REVISI,
    } as const

    await prisma.budget.update({
      where: { id: budgetId },
      data: { status: statusMap[action], note: note || null },
    })

    // Notifikasi ke pengaju (PAE/admin)
    const submitters = await prisma.membership.findMany({
      where: { orgId: budget.organizationId, role: { in: PAE_ROLES } },
      select: { userId: true },
    })
    const label = action === "SAHKAN" ? "disahkan" : action === "TOLAK" ? "ditolak" : "perlu direvisi"
    await notifyUsers(
      submitters.map((s) => s.userId),
      {
        title: `RAB ${label}`,
        body: `"${budget.title}" ${label}${note ? `: ${note}` : "."}`,
        link: "/dashboard/anggaran",
        type: "BUDGET",
      }
    )

    revalidatePath("/dashboard/anggaran")
    revalidatePath("/dashboard/pengesahan-anggaran")
    return { success: true, message: `RAB berhasil di-${label}.` }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal memproses RAB." }
  }
}

/** PAE: hapus RAB (hanya draf/ditolak). */
export async function deleteBudget(budgetId: string) {
  try {
    const { userId } = await getSession()
    const budget = await prisma.budget.findUnique({ where: { id: budgetId } })
    if (!budget) return { success: false, message: "RAB tidak ditemukan." }
    await requireRole(userId, PAE_ROLES, budget.organizationId)
    const deletable: BudgetStatus[] = [BudgetStatus.DRAFT, BudgetStatus.DITOLAK, BudgetStatus.REVISI]
    if (!deletable.includes(budget.status)) {
      return { success: false, message: "RAB yang sudah diajukan/disahkan tidak bisa dihapus." }
    }
    await prisma.budget.delete({ where: { id: budgetId } })
    revalidatePath("/dashboard/anggaran")
    return { success: true, message: "RAB dihapus." }
  } catch (error: any) {
    return { success: false, message: error.message || "Gagal menghapus RAB." }
  }
}
