"use client"

import Hero from "./components/Hero"
import DynamicFrameLayout from "./components/DynamicFrameLayout"
import PokerCarousel from "./components/PokerCarousel"
import DirectoryList from "./components/DirectoryList"
import ScrollManager from "./components/ScrollManager"

export default function Home() {
  return (
    <>
      <ScrollManager />
      <div className="w-full overflow-x-hidden snap-y snap-mandatory">
        <Hero />
        <DynamicFrameLayout />
        <PokerCarousel />
      </div>
      <DirectoryList />
    </>
  )
}
