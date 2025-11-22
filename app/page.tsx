import { ShortsFeed } from "@/components/shorts-feed"

export default function Home() {
  return (
    <main className="h-screen w-screen bg-background text-foreground overflow-hidden">
      <ShortsFeed />
    </main>
  )
}
