"use client"

import VideoSlider from "../components/VideoSlider"
import CinemaNavBar from "../components/CinemaNavBar"

export default function CinemaPage() {
  return (
    <div className="cinema-page h-screen w-screen overflow-hidden flex flex-col" style={{ backgroundColor: "black", position: "relative" }}>
      <CinemaNavBar />
      <div className="w-full h-full flex justify-center items-center" style={{ overflow: "hidden", position: "relative", zIndex: 4 }}>
        <VideoSlider />
      </div>
    </div>
  )
} 