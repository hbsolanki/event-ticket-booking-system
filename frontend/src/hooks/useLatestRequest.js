import { useCallback, useRef } from 'react'

/** Track the latest async request id so stale responses can be ignored. */
export function useLatestRequest() {
  const requestIdRef = useRef(0)

  const nextRequestId = useCallback(() => {
    requestIdRef.current += 1
    return requestIdRef.current
  }, [])

  const isLatest = useCallback((id) => id === requestIdRef.current, [])

  return { nextRequestId, isLatest }
}
