"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Search, ChevronDown } from "lucide-react"

type SearchEngine = {
  name: string
  icon: string
  searchUrl: string
}

const searchEngines: SearchEngine[] = [
  {
    name: "Bing",
    icon: "/images/bing.png", 
    searchUrl: "https://www.bing.com/search?q=",
  },
  {
    name: "Google",
    icon: "/images/google.png", 
    searchUrl: "https://www.google.com/search?q=",
  },
  {
    name: "Baidu",
    icon: "/images/baidu.png", 
    searchUrl: "https://www.baidu.com/s?wd=",
  },
]

export default function SearchBar() {
  const [selectedEngine, setSelectedEngine] = useState(searchEngines[0])
  const [searchQuery, setSearchQuery] = useState("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const handleMouseEnter = () => setIsDropdownOpen(true)
  const handleMouseLeave = () => setIsDropdownOpen(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.open(`${selectedEngine.searchUrl}${encodeURIComponent(searchQuery)}`, "_blank")
    }
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <form 
      onSubmit={handleSearch} 
      className="flex items-center w-full max-w-md bg-gray-50 super-rounded overflow-visible shadow-2xl hover:shadow-2xl transition-shadow duration-200"
      style={{ position: 'relative', zIndex: 999999 }}
    >
      {/* 使用单个容器包裹按钮和菜单 */}
      <div 
        className="relative flex items-center search-dropdown-container"
        onMouseEnter={() => setIsDropdownOpen(true)}
        onMouseLeave={() => setIsDropdownOpen(false)}
        style={{ position: 'relative', zIndex: 999999 }}
      >
        <button
          ref={buttonRef}
          type="button"
          className="flex items-center px-3 py-2 hover:bg-gray-100 rounded-l-full cursor-pointer transition-colors duration-200 active:bg-gray-200"
          aria-expanded={isDropdownOpen}
          aria-haspopup="true"
        >
          <img
            src={selectedEngine.icon}
            alt={selectedEngine.name}
            width={20}
            height={20}
            className="mr-1"
            onError={(e) => e.currentTarget.src = "/placeholder.svg?height=20&width=20"}
          />
          <ChevronDown
            className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isDropdownOpen && (
          <>
            {/* 透明的连接区域 */}
            <div className="absolute top-full left-0 w-full h-4" />
            <div style={{ position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', zIndex: 999999, pointerEvents: 'none' }}>
            <div
              ref={dropdownRef}
                className="absolute top-[calc(100%+0.5rem)] left-0 w-40 bg-gray-50 rounded-3xl shadow-2xl z-[99999] overflow-hidden"
                style={{ animation: "fadeIn 0.2s ease-in-out", pointerEvents: 'auto', position: 'relative', top: buttonRef.current ? buttonRef.current.getBoundingClientRect().bottom + 8 : 0, left: buttonRef.current ? buttonRef.current.getBoundingClientRect().left : 0 }}
            >
              <div className="py-1">
                {searchEngines.map((engine) => (
                  <button
                    key={engine.name}
                    type="button"
                    className={`flex items-center w-full px-4 py-2 text-left text-sm text-black hover:bg-gray-100 transition-colors duration-150 ${
                      selectedEngine.name === engine.name ? "bg-gray-50" : ""
                    }`}
                    onClick={() => {
                      setSelectedEngine(engine)
                      setIsDropdownOpen(false)
                    }}
                  >
                    <img
                      src={engine.icon}
                      alt={engine.name}
                      width={20}
                      height={20}
                      className="mr-1"
                      onError={(e) => e.currentTarget.src = "/placeholder.svg?height=20&width=20"}
                    />
                    <span className="ml-2">{engine.name}</span>
                  </button>
                ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search the web..."
        className="flex-1 py-2 px-2 outline-none text-gray-800"
      />

      <button type="submit" className="p-2 text-gray-500 hover:text-gray-700">
        <Search className="h-5 w-5" />
      </button>
    </form>
  )
}
