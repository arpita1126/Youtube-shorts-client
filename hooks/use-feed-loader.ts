"use client"

export function useFeedLoader() {
  // Calculate how many items to load based on network conditions
  const calculateItemsToLoad = (bandwidth: number | null, dataSaverMode: boolean): number => {
    // Data saver always loads minimal items
    if (dataSaverMode) {
      return 5
    }

    // No bandwidth data: default to safe amount
    if (!bandwidth) {
      return 10
    }

    // Adaptive loading based on bandwidth
    if (bandwidth < 100) return 3 // Extremely poor: 3 items
    if (bandwidth < 150) return 5 // Poor: 5 items
    if (bandwidth < 300) return 8 // Fair: 8 items
    if (bandwidth < 500) return 12 // Good: 12 items
    return 20 // Excellent: 20 items
  }

  // Check if prefetching is appropriate (only on good networks)
  const shouldPrefetch = (bandwidth: number | null): boolean => {
    return bandwidth ? bandwidth > 400 : false
  }

  return { calculateItemsToLoad, shouldPrefetch }
}
