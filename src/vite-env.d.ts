/// <reference types="vite/client" />

import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'motion-div': DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>
    }
  }
}
