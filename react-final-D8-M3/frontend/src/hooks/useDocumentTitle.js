import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Сиреневый ключ` : 'Сиреневый ключ — прокат инструмента'
  }, [title])
}
