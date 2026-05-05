import { useEffect, useRef, useState } from 'react'
import scrollama from 'scrollama'

export function useScrollama(options = {}) {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const scrollerRef = useRef(null)

  useEffect(() => {
    const scroller = scrollama()
    scrollerRef.current = scroller

    scroller
      .setup({
        step: '.step',
        offset: 0.5,
        progress: options.progress || false,
        debug: false,
        ...options,
      })
      .onStepEnter(({ index }) => setCurrentStep(index))
      .onStepProgress && scroller.onStepProgress(({ progress }) => setProgress(progress))

    window.addEventListener('resize', scroller.resize)
    return () => {
      window.removeEventListener('resize', scroller.resize)
      scroller.destroy()
    }
  }, [])

  return { currentStep, progress }
}
