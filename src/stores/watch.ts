import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useWatchStore = defineStore(
  'au-watch',
  () => {
    /** Lotes que o visitante acompanha. */
    const watched = ref<number[]>([3, 10, 16])
    /** Ids dos lances que o visitante deu nesta sessão. */
    const myBidIds = ref<number[]>([])

    function toggleWatch(lotId: number) {
      watched.value = watched.value.includes(lotId)
        ? watched.value.filter((id) => id !== lotId)
        : [...watched.value, lotId]
    }
    function isWatched(lotId: number) {
      return watched.value.includes(lotId)
    }
    function rememberBid(bidId: number) {
      if (myBidIds.value.includes(bidId)) return
      myBidIds.value = [...myBidIds.value, bidId]
    }
    function isMine(bidId: number) {
      return myBidIds.value.includes(bidId)
    }
    function clear() {
      watched.value = []
      myBidIds.value = []
    }

    return { watched, myBidIds, toggleWatch, isWatched, rememberBid, isMine, clear }
  },
  {
    persist: { key: 'au-watch', pick: ['watched', 'myBidIds'] },
  }
)
