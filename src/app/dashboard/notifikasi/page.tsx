import { Bell } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import NotifikasiClient from "./notifikasi-client"

export default async function DashboardNotifikasiPage() {
  const session = await auth()
  const userId = session?.user ? (session.user as any).id : ""

  const notifications = userId
    ? await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold tracking-tight flex items-center gap-2">
          <Bell className="h-7 w-7 text-primary" />
          <span className="text-aurora">Notifikasi</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Pemberitahuan terkait review tulisan, komunitas, dan aktivitas akun Anda.
        </p>
      </div>

      <NotifikasiClient initialNotifications={JSON.parse(JSON.stringify(notifications))} />
    </div>
  )
}
