export default function OrgFooter({ name }: { name: string }) {
  return (
    <footer className="mt-auto border-t border-border py-8 bg-muted/20">
      <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
        © 2026 {name} · Universitas Raharja. All rights reserved.
      </div>
    </footer>
  )
}
