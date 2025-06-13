import Hero from "./components/Hero"
import DynamicFrameLayout from "./components/DynamicFrameLayout"
import PokerCarousel from "./components/PokerCarousel"
import DirectoryList from "./components/DirectoryList"

export default function Home() {
  return (
    <>
      <div className="mx-auto max-w-[2000px] px-4 sm:px-6 lg:px-8">
        <Hero />
        <div className="w-full">
          <DynamicFrameLayout />
        </div>
        <PokerCarousel />
      </div>
      <DirectoryList />
    </>
  )
}
