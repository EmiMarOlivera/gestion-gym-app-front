import type { ReactNode } from 'react'
import styles from './Screen.module.css'

interface ScreenProps {
  // Renders its own <main> landmark; leave false inside AuthenticatedLayout, which already has one.
  standalone?: boolean
  children: ReactNode
}

export function Screen({ standalone = false, children }: ScreenProps) {
  const Wrapper = standalone ? 'main' : 'div'
  return (
    <Wrapper className={styles.screen}>
      <div className={styles.card}>{children}</div>
    </Wrapper>
  )
}
