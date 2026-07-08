"use client"

import { useState, useEffect, useRef } from "react"

export function useAnimatedNumber(
  target: number,
  options: { duration?: number; decimals?: number; enabled?: boolean } = {}
) {
  const { duration = 1200, decimals = 0, enabled = true } = options
  const [value, setValue] = useState(0)
  const startRef = useRef<number | null>(null)
  const fromRef = useRef(0)
  const toRef = useRef(target)

  useEffect(() => {
    if (!enabled) {
      setValue(target)
      return
    }
    fromRef.current = value
    toRef.current = target
    startRef.current = null

    let raf = 0
    const step = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp
      const progress = Math.min((timestamp - startRef.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = fromRef.current + (toRef.current - fromRef.current) * eased
      setValue(current)
      if (progress < 1) {
        raf = requestAnimationFrame(step)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, enabled])

  return Number(value.toFixed(decimals))
}
