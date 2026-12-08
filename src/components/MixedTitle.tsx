/**
 * 把字符串切成「汉字段」与「拉丁/数字段」。
 *
 * 展示字体 Cormorant 的大写字高只有 0.625em，而汉字约占 0.88em。
 * 同一行混排时，数字与字母会明显矮一截，看起来像下标。
 * 分段后给拉丁段单独放大，两者视觉尺寸才对得上。
 */
export function splitScript(text: string): { text: string; latin: boolean }[] {
  const out: { text: string; latin: boolean }[] = []
  for (const ch of text) {
    // 汉字、全角标点按汉字段处理；拉丁字母、数字、半角符号按拉丁段处理
    const code = ch.codePointAt(0) ?? 0
    const latin = code > 0x20 && code <= 0x24f
    const last = out[out.length - 1]
    if (last && last.latin === latin) last.text += ch
    else out.push({ text: ch, latin })
  }
  return out
}

interface MixedTitleProps {
  text: string
  className?: string
}

/**
 * 中西混排标题：拉丁段放大到与汉字等高，并统一开 lining 数字。
 * 只用于展示字体的大标题，不用于 UI 标签。
 */
export function MixedTitle({ text, className = '' }: MixedTitleProps) {
  return (
    <span className={className}>
      {splitScript(text).map((seg, i) =>
        seg.latin ? (
          <span key={i} className="text-[1.36em] leading-[0]">
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </span>
  )
}
