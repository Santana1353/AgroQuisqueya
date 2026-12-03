import { SiteHeader, MobileTabBar } from '@/components/store/site-header'
import { SiteFooter } from '@/components/store/site-footer'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <SiteFooter />
      <MobileTabBar />
    </div>
  )
}
