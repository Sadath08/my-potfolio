import React, { useEffect, useRef } from 'react'

/**
 * Minimal, high-DPI interactive dot-grid background (Linear / Vercel / Raycast style).
 * Dots react to cursor movement with smooth spring repulsion, subtle 3D lens sizing,
 * blue/cyan illumination, faint connecting ambient wave, and click ripples.
 */
export function InteractiveDotGrid({ theme = 'dark', className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0

    const pointer = { x: -9999, y: -9999, active: false }
    const ripples = []
    let dots = []

    const buildGrid = (w, h) => {
      const spacing = w < 640 ? 28 : 32
      const cols = Math.ceil(w / spacing) + 1
      const rows = Math.ceil(h / spacing) + 1
      const offsetX = (w - (cols - 1) * spacing) / 2
      const offsetY = (h - (rows - 1) * spacing) / 2
      const arr = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacing
          const by = offsetY + r * spacing
          arr.push({ bx, by, x: bx, y: by, vx: 0, vy: 0 })
        }
      }
      return arr
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = buildGrid(width, height)
    }

    resize()

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) {
        pointer.active = false
        return
      }
      pointer.x = nx
      pointer.y = ny
      pointer.active = true
    }

    const handleLeave = () => {
      pointer.active = false
    }

    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return
      ripples.push({ x: cx, y: cy, r: 0, maxR: Math.max(width, height) * 0.55, alpha: 1 })
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerleave', handleLeave)
    canvas.parentElement?.addEventListener('click', handleClick)

    const isLight = theme === 'light'
    const baseRgb = isLight ? [15, 23, 42] : [148, 163, 184]
    const blueRgb = isLight ? [37, 99, 235] : [59, 130, 246]
    const cyanRgb = isLight ? [8, 145, 178] : [34, 211, 238]

    const startTime = performance.now()
    const radius = 190

    const drawFrame = (now) => {
      const t = (now - startTime) * 0.001
      ctx.clearRect(0, 0, width, height)

      // Advance click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += 7.5
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR)
        if (rp.r >= rp.maxR) ripples.splice(i, 1)
      }

      // Subtle ambient radial halo under cursor
      if (pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260)
        glow.addColorStop(0, isLight ? 'rgba(37,99,235,0.06)' : 'rgba(59,130,246,0.10)')
        glow.addColorStop(0.5, isLight ? 'rgba(8,145,178,0.025)' : 'rgba(34,211,238,0.035)')
        glow.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, width, height)
      }

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]

        // Soft ambient diagonal shimmer wave
        const wave = Math.sin(d.bx * 0.0065 + d.by * 0.0055 - t * 1.15) * 0.5 + 0.5
        let influence = 0
        let rippleBoost = 0

        if (!reducedMotion) {
          let tx = d.bx
          let ty = d.by

          // Cursor spring magnetic deflection + 3D lens rise
          if (pointer.active) {
            const dx = d.bx - pointer.x
            const dy = d.by - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < radius && dist > 0.01) {
              const p = 1 - dist / radius
              const eased = p * p
              influence = eased
              const push = eased * 18
              tx += (dx / dist) * push
              ty += (dy / dist) * push
            }
          }

          // Concentric click ripple impulse
          for (let j = 0; j < ripples.length; j++) {
            const rp = ripples[j]
            const dx = d.bx - rp.x
            const dy = d.by - rp.y
            const dist = Math.hypot(dx, dy)
            const ringDiff = Math.abs(dist - rp.r)
            if (ringDiff < 55 && dist > 0.01) {
              const band = (1 - ringDiff / 55) * rp.alpha
              rippleBoost = Math.max(rippleBoost, band)
              tx += (dx / dist) * band * 10
              ty += (dy / dist) * band * 10
            }
          }

          // Smooth damped spring return to rest position
          d.vx = (d.vx + (tx - d.x) * 0.16) * 0.78
          d.vy = (d.vy + (ty - d.y) * 0.16) * 0.78
          d.x += d.vx
          d.y += d.vy
        }

        const energy = Math.min(1, influence + rippleBoost * 0.9)
        const dotR = (isLight ? 1.15 : 1.1) + energy * 1.75 + wave * 0.25

        // Blend base slate -> electric blue -> cyan peak
        let r = baseRgb[0]
        let g = baseRgb[1]
        let b = baseRgb[2]
        if (energy > 0.01) {
          const toCyan = Math.max(0, (energy - 0.45) / 0.55)
          const mixR = blueRgb[0] + (cyanRgb[0] - blueRgb[0]) * toCyan
          const mixG = blueRgb[1] + (cyanRgb[1] - blueRgb[1]) * toCyan
          const mixB = blueRgb[2] + (cyanRgb[2] - blueRgb[2]) * toCyan
          r = Math.round(r + (mixR - r) * energy)
          g = Math.round(g + (mixG - g) * energy)
          b = Math.round(b + (mixB - b) * energy)
        }

        const alpha = (isLight ? 0.13 : 0.17) + wave * 0.08 + energy * 0.72
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha)})`
        ctx.beginPath()
        ctx.arc(d.x, d.y, dotR, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(step)
      }
    }

    const step = (now) => drawFrame(now)
    rafId = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerleave', handleLeave)
      canvas.parentElement?.removeEventListener('click', handleClick)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  )
}
