import { motion } from 'motion/react'
import { PAGE_ENTRANCE_MOTION } from '../constants/motion.ts'
import type { PageTransitionProps } from '../types/components.ts'

export function PageTransition({
  children,
  className = 'space-y-10',
}: PageTransitionProps) {
  return (
    <motion.div
      initial={PAGE_ENTRANCE_MOTION.initial}
      animate={PAGE_ENTRANCE_MOTION.animate}
      transition={PAGE_ENTRANCE_MOTION.transition}
      className={className}
    >
      {children}
    </motion.div>
  )
}
