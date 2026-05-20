"use client"

import * as React from "react"

type Toast = {
  title?: React.ReactNode
  description?: React.ReactNode
  variant?: "default" | "destructive"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

function toast(_props: Toast) {
  const id = genId()

  return {
    id,
    dismiss: () => undefined,
    update: (_props: Toast) => undefined,
  }
}

export { toast }
