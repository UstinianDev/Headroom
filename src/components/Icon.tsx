import type { LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

/**
 * 图标规格：视觉 16px，描边 1.75。
 *
 * 为什么不是 14px：14px 下 Lucide 的 2px 描边会把字腔糊掉，
 * 和 13px 文字并排时视觉重量反超。16px + 1.75 描边与文字等重。
 * 热区由外层按钮负责（最小 36px），图标本身不承担点击面积。
 */
export const ICON_SIZE = 16
export const ICON_STROKE = 1.75

export function iconProps(props: LucideProps = {}): LucideProps {
  return {
    size: ICON_SIZE,
    strokeWidth: ICON_STROKE,
    'aria-hidden': true,
    ...props,
  }
}

/** 包装一个 Lucide 图标，统一规格，避免各处手写 size / strokeWidth */
export function withIconDefaults(Icon: ComponentType<LucideProps>): ComponentType<LucideProps> {
  function UniformIcon(props: LucideProps) {
    return <Icon {...iconProps(props)} />
  }
  UniformIcon.displayName = `Icon(${Icon.displayName ?? 'anonymous'})`
  return UniformIcon
}
