import React, { useState, useRef, useEffect, useCallback } from 'react'
import Button from '../Button'
import { cn } from '@/lib/utils'

/**
 * RangeSlider Component
 * Custom range slider with support for dual range (start/end)
 * Uses Button components with round variant for thumbs
 * Replaces native input[type="range"] with full design system integration
 * 
 * @param {number} min - Minimum value (default: 0)
 * @param {number} max - Maximum value (default: 100)
 * @param {number} value - Current value (for single range)
 * @param {number} startValue - Start value (for dual range)
 * @param {number} endValue - End value (for dual range)
 * @param {Function} onChange - Callback when value changes (single range)
 * @param {Function} onStartChange - Callback when start value changes (dual range)
 * @param {Function} onEndChange - Callback when end value changes (dual range)
 * @param {string} accentColor - Accent color for thumbs
 * @param {string} borderColor - Border color for thumbs
 * @param {boolean} dual - Whether to use dual range mode
 * @param {Function} onThumbActive - Callback when thumb becomes active ('start' | 'end' | null)
 * @param {string} className - Additional CSS classes
 * @param {object} style - Additional inline styles
 */
export default function RangeSlider({
  min = 0,
  max = 100,
  value,
  startValue,
  endValue,
  onChange,
  onStartChange,
  onEndChange,
  accentColor,
  borderColor,
  dual = false,
  onThumbActive,
  className = '',
  style = {},
}) {
  const sliderRef = useRef(null)
  const [activeThumb, setActiveThumb] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [hoveredThumb, setHoveredThumb] = useState(null)
  
  // Defaults to the active theme tokens (shadcn / CSS variables)
  // Use string values so callers can still override with any CSS color.
  const thumbAccentColor = accentColor || 'hsl(var(--primary))'
  const thumbBorderColor = borderColor || 'hsl(var(--card))'
  
  // Calculate position percentage from value
  const getPosition = useCallback((val) => {
    return ((val - min) / (max - min)) * 100
  }, [min, max])
  
  // Calculate value from position percentage
  const getValueFromPosition = useCallback((position) => {
    return Math.round(min + (position / 100) * (max - min))
  }, [min, max])
  
  // Handle thumb drag
  const handleMouseDown = useCallback((e, thumbType) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
    setActiveThumb(thumbType)
    onThumbActive?.(thumbType)
  }, [onThumbActive])
  
  // Handle track click to move nearest thumb
  const handleTrackClick = useCallback((e) => {
    if (isDragging || !sliderRef.current) return
    if (e.target.classList.contains('range-thumb')) return // Don't handle if clicking directly on thumb
    
    const rect = sliderRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const newValue = getValueFromPosition(percentage)
    
    if (dual && startValue !== undefined && endValue !== undefined) {
      // Move the thumb that's closest to the click position
      const startDistance = Math.abs(getPosition(startValue) - percentage)
      const endDistance = Math.abs(getPosition(endValue) - percentage)
      
      if (startDistance < endDistance) {
        // Move start thumb
        const clampedValue = Math.min(newValue, Math.max(min, endValue - 1))
        onStartChange?.(clampedValue)
      } else {
        // Move end thumb
        const clampedValue = Math.max(newValue, Math.min(max, startValue + 1))
        onEndChange?.(clampedValue)
      }
    } else if (!dual && value !== undefined) {
      onChange?.(newValue)
    }
  }, [dual, isDragging, min, max, startValue, endValue, value, getPosition, getValueFromPosition, onChange, onStartChange, onEndChange])
  
  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !activeThumb || !sliderRef.current) return
    
    const rect = sliderRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const newValue = getValueFromPosition(percentage)
    
    if (dual) {
      if (activeThumb === 'start') {
        // Ensure start doesn't exceed end (minimum 1% gap)
        const clampedValue = Math.min(newValue, Math.max(min, (endValue ?? max) - 1))
        onStartChange?.(clampedValue)
      } else if (activeThumb === 'end') {
        // Ensure end doesn't go below start (minimum 1% gap)
        const clampedValue = Math.max(newValue, Math.min(max, (startValue ?? min) + 1))
        onEndChange?.(clampedValue)
      }
    } else {
      onChange?.(newValue)
    }
  }, [isDragging, activeThumb, dual, min, max, startValue, endValue, getValueFromPosition, onChange, onStartChange, onEndChange])
  
  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      setActiveThumb(null)
      onThumbActive?.(null)
    }
  }, [isDragging, onThumbActive])
  
  // Touch event handlers
  const handleTouchStart = useCallback((e, thumbType) => {
    e.preventDefault()
    setIsDragging(true)
    setActiveThumb(thumbType)
    onThumbActive?.(thumbType)
  }, [onThumbActive])
  
  const handleTouchMove = useCallback((e) => {
    if (!isDragging || !activeThumb || !sliderRef.current) return
    
    const touch = e.touches[0]
    const rect = sliderRef.current.getBoundingClientRect()
    const x = touch.clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const newValue = getValueFromPosition(percentage)
    
    if (dual) {
      if (activeThumb === 'start') {
        const clampedValue = Math.min(newValue, Math.max(min, (endValue ?? max) - 1))
        onStartChange?.(clampedValue)
      } else if (activeThumb === 'end') {
        const clampedValue = Math.max(newValue, Math.min(max, (startValue ?? min) + 1))
        onEndChange?.(clampedValue)
      }
    } else {
      onChange?.(newValue)
    }
  }, [isDragging, activeThumb, dual, min, max, startValue, endValue, getValueFromPosition, onChange, onStartChange, onEndChange])
  
  const handleTouchEnd = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      setActiveThumb(null)
      onThumbActive?.(null)
    }
  }, [isDragging, onThumbActive])
  
  // Global mouse/touch event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.addEventListener('touchmove', handleTouchMove, { passive: false })
      document.addEventListener('touchend', handleTouchEnd)
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.removeEventListener('touchmove', handleTouchMove)
        document.removeEventListener('touchend', handleTouchEnd)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd])
  
  // Render single thumb (single range mode)
  const renderSingleThumb = () => {
    if (dual || value === undefined) return null
    
    const position = getPosition(value)
    const isHovered = hoveredThumb === 'single'
    const isActive = activeThumb === 'single'
    
    return (
      <Button
        variant="round"
        size="sm"
        className="range-thumb"
        style={{
          position: 'absolute',
          left: `${position}%`,
          top: '50%',
          transform: 'translate(-50%, -50%)',
          transformOrigin: 'center',
          cursor: isDragging && isActive ? 'grabbing' : 'grab',
          boxShadow: isHovered || isActive ? '0 4px 12px rgba(0, 0, 0, 0.4)' : '0 2px 8px rgba(0, 0, 0, 0.3)',
          transition: isDragging && isActive ? 'none' : 'all 150ms',
          zIndex: isActive ? 12 : 11,
          userSelect: 'none',
          backgroundColor: thumbAccentColor,
          border: `3px solid ${thumbBorderColor}`,
          ...(isHovered || isActive ? { transform: 'translate(-50%, -50%) scale(1.15)' } : {}),
        }}
        onMouseDown={(e) => handleMouseDown(e, 'single')}
        onTouchStart={(e) => handleTouchStart(e, 'single')}
        onMouseEnter={() => setHoveredThumb('single')}
        onMouseLeave={() => setHoveredThumb(null)}
        onClick={(e) => e.preventDefault()}
      />
    )
  }
  
  // Render dual thumbs (dual range mode)
  const renderDualThumbs = () => {
    if (!dual || startValue === undefined || endValue === undefined) return null
    
    const startPosition = getPosition(startValue)
    const endPosition = getPosition(endValue)
    const isStartHovered = hoveredThumb === 'start'
    const isEndHovered = hoveredThumb === 'end'
    const isStartActive = activeThumb === 'start'
    const isEndActive = activeThumb === 'end'
    
    return (
      <>
        {/* Start thumb */}
        <Button
          variant="round"
          size="sm"
          className="range-thumb range-thumb-start"
          style={{
            position: 'absolute',
            left: `${startPosition}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            transformOrigin: 'center',
            cursor: isDragging && isStartActive ? 'grabbing' : 'grab',
            boxShadow: isStartHovered || isStartActive ? '0 4px 12px rgba(0, 0, 0, 0.4)' : '0 2px 8px rgba(0, 0, 0, 0.3)',
            transition: isDragging && isStartActive ? 'none' : 'all 150ms',
            zIndex: isStartActive ? 12 : 11,
            userSelect: 'none',
            backgroundColor: thumbAccentColor,
            border: `3px solid ${thumbBorderColor}`,
            ...(isStartHovered || isStartActive ? { transform: 'translate(-50%, -50%) scale(1.15)' } : {}),
          }}
          onMouseDown={(e) => handleMouseDown(e, 'start')}
          onTouchStart={(e) => handleTouchStart(e, 'start')}
          onMouseEnter={() => setHoveredThumb('start')}
          onMouseLeave={() => setHoveredThumb(null)}
          onClick={(e) => e.preventDefault()}
        />
        {/* End thumb */}
        <Button
          variant="round"
          size="sm"
          className="range-thumb range-thumb-end"
          style={{
            position: 'absolute',
            left: `${endPosition}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            transformOrigin: 'center',
            cursor: isDragging && isEndActive ? 'grabbing' : 'grab',
            boxShadow: isEndHovered || isEndActive ? '0 4px 12px rgba(0, 0, 0, 0.4)' : '0 2px 8px rgba(0, 0, 0, 0.3)',
            transition: isDragging && isEndActive ? 'none' : 'all 150ms',
            zIndex: isEndActive ? 12 : 11,
            userSelect: 'none',
            backgroundColor: thumbAccentColor,
            border: `3px solid ${thumbBorderColor}`,
            ...(isEndHovered || isEndActive ? { transform: 'translate(-50%, -50%) scale(1.15)' } : {}),
          }}
          onMouseDown={(e) => handleMouseDown(e, 'end')}
          onTouchStart={(e) => handleTouchStart(e, 'end')}
          onMouseEnter={() => setHoveredThumb('end')}
          onMouseLeave={() => setHoveredThumb(null)}
          onClick={(e) => e.preventDefault()}
        />
      </>
    )
  }
  
  return (
    <div
      ref={sliderRef}
      className={cn("relative w-full h-2 rounded-md bg-muted cursor-pointer", className)}
      style={style}
      onClick={handleTrackClick}
    >
      {/* Track background (already set via class) */}
      <div className="absolute inset-0 rounded-md pointer-events-none" />
      
      {/* Thumbs */}
      {dual ? renderDualThumbs() : renderSingleThumb()}
    </div>
  )
}
