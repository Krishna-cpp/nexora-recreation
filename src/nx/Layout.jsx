// Port of `ma` (texts/publicapp.txt ~3001). The reference also mounts `Ks` (challenge anti-screenshot
// watermark) here — intentionally left out, it is competition infrastructure, not site UI.
import { Outlet, useLocation } from 'react-router-dom'
import AnnouncementBar from './AnnouncementBar'
import Footer from './Footer'
import Navbar from './Navbar'
import { Cursor, Intro, PageTransition, ProgressBar, SmoothScroll } from './fx'

export default function Layout() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F9]">
      <Intro />
      <SmoothScroll />
      <Cursor />
      <ProgressBar />
      <AnnouncementBar />
      <Navbar overlay={pathname === '/'} />
      <main className="flex-1">
        <PageTransition key={pathname} id={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  )
}
