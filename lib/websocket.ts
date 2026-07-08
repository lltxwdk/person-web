"use client"

import { useEffect, useRef, useCallback } from "react"
import { DiagnosisTask } from "./types"

export type TaskUpdateListener = (task: DiagnosisTask) => void

export class TaskSocketClient {
  private socket: WebSocket | null = null
  private listeners = new Set<TaskUpdateListener>()
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private url: string

  constructor(url?: string) {
    this.url =
      url ||
      (process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000/ws/tasks")
  }

  connect() {
    if (this.socket || typeof window === "undefined") return

    this.socket = new WebSocket(this.url)

    this.socket.onopen = () => {
      console.info("[TaskSocket] connected")
    }

    this.socket.onmessage = (event) => {
      try {
        const task = JSON.parse(event.data) as DiagnosisTask
        this.listeners.forEach((cb) => cb(task))
      } catch (err) {
        console.error("[TaskSocket] failed to parse message", err)
      }
    }

    this.socket.onclose = () => {
      this.socket = null
      this.scheduleReconnect()
    }

    this.socket.onerror = (err) => {
      console.error("[TaskSocket] error", err)
    }
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.socket?.close()
    this.socket = null
  }

  subscribe(listener: TaskUpdateListener) {
    this.listeners.add(listener)
    this.connect()
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) {
        this.disconnect()
      }
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer || this.listeners.size === 0) return
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.connect()
    }, 3000)
  }
}

export function useTaskSocket(
  onUpdate: TaskUpdateListener,
  enabled = true
) {
  const clientRef = useRef<TaskSocketClient | null>(null)

  const stableOnUpdate = useCallback(onUpdate, [onUpdate])

  useEffect(() => {
    if (!enabled || process.env.NEXT_PUBLIC_MOCK_API === "true") return

    if (!clientRef.current) {
      clientRef.current = new TaskSocketClient()
    }

    return clientRef.current.subscribe(stableOnUpdate)
  }, [enabled, stableOnUpdate])
}
