import React from 'react'
import { getComponentStyles, getTextColor, getColor } from '../../utils/designSystem'
import { X } from 'lucide-react'

interface TagProps {
  children: React.ReactNode
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md' | 'lg'
  onRemove?: () => void
  removable?: boolean
  className?: string
}

/**
 * Tag Component
 * Displays a tag/badge with glassmorphism styling that aligns with the design system.
 * Supports multiple variants, sizes, and optional removal functionality.
 */
export const Tag: React.FC<TagProps> = ({
  children,
  variant = 'default',
  size = 'md',
  onRemove,
  removable = false,
  className = '',
}) => {
  // Size configurations following 8-point grid
  const sizeConfig = {
    sm: {
      padding: '4px 12px', // 4px vertical, 12px horizontal
      fontSize: '11px', // text-xs from design system
      lineHeight: '16px', // 8*2
      borderRadius: '6px',
      iconSize: '12px',
      gap: '4px',
    },
    md: {
      padding: '6px 16px', // 6px vertical (not perfect 8px but acceptable for small elements), 16px horizontal
      fontSize: '13px', // text-sm from design system
      lineHeight: '20px', // 8*2.5
      borderRadius: '8px', // rounded-base
      iconSize: '14px',
      gap: '6px',
    },
    lg: {
      padding: '8px 20px', // 8px vertical, 20px horizontal
      fontSize: '15px', // text-base from design system
      lineHeight: '24px', // 8*3
      borderRadius: '10px',
      iconSize: '16px',
      gap: '8px',
    },
  }

  const currentSize = sizeConfig[size] || sizeConfig.md

  // Get tag styles from design system
  const baseStyles = getComponentStyles('tag', variant)
  const textColor = getTextColor('primary')
  const hoverStyles = getComponentStyles('tag', variant, 'hover')
  const activeStyles = getComponentStyles('tag', variant, 'active')

  // Handle remove button click
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onRemove) {
      onRemove()
    }
  }

  // Handle hover state
  const [isHovered, setIsHovered] = React.useState(false)

  const combinedStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: currentSize.gap,
    padding: currentSize.padding,
    fontSize: currentSize.fontSize,
    lineHeight: currentSize.lineHeight,
    borderRadius: currentSize.borderRadius,
    backgroundColor: isHovered && hoverStyles?.background
      ? hoverStyles.background
      : baseStyles?.background || 'rgba(255, 255, 255, 0.05)',
    backdropFilter: baseStyles?.backdropFilter || 'blur(12px)',
    border: isHovered && hoverStyles?.border
      ? hoverStyles.border
      : baseStyles?.border || '1px solid rgba(255, 255, 255, 0.12)',
    color: baseStyles?.color || textColor,
    transition: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: removable ? 'pointer' : 'default',
    boxShadow: baseStyles?.shadow || 'none',
    fontFamily: 'inherit',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  }

  return (
    <span
      className={className}
      style={combinedStyles}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {removable && (
        <button
          onClick={handleRemove}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            padding: '0',
            margin: '0',
            marginLeft: currentSize.gap,
            color: 'inherit',
            opacity: 0.7,
            transition: 'opacity 150ms',
            width: currentSize.iconSize,
            height: currentSize.iconSize,
            minWidth: currentSize.iconSize,
            minHeight: currentSize.iconSize,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.7'
          }}
          aria-label="Remove tag"
        >
          <X size={currentSize.iconSize} strokeWidth={2} />
        </button>
      )}
    </span>
  )
}

export default Tag
