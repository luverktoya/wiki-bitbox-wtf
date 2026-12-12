let timer: ReturnType<typeof setTimeout> | undefined

/** Общее состояние шапки, поиска, бокового меню и плашки «Скопировано». */
export function useWikiUi() {
  const searchOpen = useState('ui:search', () => false)
  const navOpen = useState('ui:nav', () => false)
  const copied = useState<string | null>('ui:copied', () => null)

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return // буфер недоступен: команда и так видна на странице
    }
    copied.value = text
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = null }, 1600)
  }

  return { searchOpen, navOpen, copied, copy }
}
