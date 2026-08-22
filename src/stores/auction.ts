import { defineStore } from 'pinia'
import { ref } from 'vue'
import { seedData } from '@/data/mock'
import { commissionOf, minimumBid, slugify, topBid } from '@/data/query'
import type {
  Auction,
  Auctioneer,
  AutoBid,
  Award,
  Bid,
  BidResult,
  Bidder,
  Category,
  Lot,
  PaymentStatus,
} from '@/data/types'

/**
 * A semente é criada com datas relativas a "agora". Se a demonstração ficar
 * guardada no navegador por muito tempo, todos os lotes já estariam vencidos —
 * por isso a base é refeita depois de algumas horas.
 */
const SEED_TTL_MS = 4 * 3_600_000

const nextId = (list: { id: number }[]) => (list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1)

export interface PlaceBidInput {
  lotId: number
  bidderId: number
  amount: number
  /** Teto do lance automático; o robô cobre até esse valor. */
  maxAmount?: number | null
}

/**
 * Robô de lance automático: enquanto houver um teto de outro participante acima
 * do lance atual, ele cobre pelo incremento mínimo.
 */
function runAutoBids(lot: Lot, bids: Bid[], autoBids: AutoBid[]): { bids: Bid[]; created: Bid[] } {
  const created: Bid[] = []
  let list = bids
  let id = nextId(list)

  for (let guard = 0; guard < 12; guard++) {
    const top = topBid(list, lot.id)
    if (!top) break

    const candidate = autoBids
      .filter((a) => a.lotId === lot.id && a.bidderId !== top.bidderId && a.maxAmount >= top.amount + lot.increment)
      .sort((a, b) => b.maxAmount - a.maxAmount)[0]
    if (!candidate) break

    const amount = Math.min(candidate.maxAmount, top.amount + lot.increment)
    const bid: Bid = {
      id: id++,
      lotId: lot.id,
      bidderId: candidate.bidderId,
      amount,
      at: new Date(Date.now() + (created.length + 1) * 1000).toISOString(),
      auto: true,
      canceled: false,
    }
    list = [...list, bid]
    created.push(bid)
  }

  return { bids: list, created }
}

/** Resultado do encerramento de um lote a partir dos lances válidos. */
function settleLot(lot: Lot, bids: Bid[], auction: Auction, at: string): { lot: Lot; award: Award | null } {
  const top = topBid(bids, lot.id)

  // Sem lance, ou reserva não atingida: o lote encerra sem venda. O valor da
  // reserva nunca é revelado ao participante.
  if (!top || (lot.reservePrice !== null && top.amount < lot.reservePrice)) {
    return { lot: { ...lot, status: 'sem-lance' }, award: null }
  }

  return {
    lot: { ...lot, status: 'arrematado' },
    award: {
      lotId: lot.id,
      bidderId: top.bidderId,
      amount: top.amount,
      at,
      commission: commissionOf(top.amount, auction.commissionPercent),
      payment: 'pendente',
      paidAt: null,
    },
  }
}

export const useAuctionStore = defineStore(
  'au-data',
  () => {
    const seed = seedData()

    const categories = ref<Category[]>(seed.categories)
    const auctioneers = ref<Auctioneer[]>(seed.auctioneers)
    const auctions = ref<Auction[]>(seed.auctions)
    const lots = ref<Lot[]>(seed.lots)
    const bids = ref<Bid[]>(seed.bids)
    const autoBids = ref<AutoBid[]>(seed.autoBids)
    const bidders = ref<Bidder[]>(seed.bidders)
    const awards = ref<Award[]>(seed.awards)
    const seededAt = ref<number>(seed.seededAt)

    // ---- Pregões --------------------------------------------------------
    function saveAuction(patch: Partial<Auction> & { id?: number }): Auction {
      const list = auctions.value
      if (patch.id) {
        const updated = list.map((a) => (a.id === patch.id ? { ...a, ...patch } : a))
        auctions.value = updated
        return updated.find((a) => a.id === patch.id)!
      }
      const title = patch.title ?? 'Novo pregão'
      const created: Auction = {
        id: nextId(list),
        slug: patch.slug || slugify(title) || `pregao-${nextId(list)}`,
        title,
        description: patch.description ?? '',
        notice: patch.notice ?? [],
        status: patch.status ?? 'agendado',
        opensAt: patch.opensAt ?? new Date().toISOString(),
        closesAt: patch.closesAt ?? new Date(Date.now() + 7 * 86_400_000).toISOString(),
        commissionPercent: patch.commissionPercent ?? 5,
        auctioneerId: patch.auctioneerId ?? auctioneers.value[0]?.id ?? 1,
        categoryIds: patch.categoryIds ?? [],
        paymentTerms: patch.paymentTerms ?? [],
        location: patch.location ?? '',
        coverSeed: patch.coverSeed || `pregao-${slugify(title)}`,
      }
      auctions.value = [...list, created]
      return created
    }

    function removeAuction(id: number) {
      const lotIds = lots.value.filter((l) => l.auctionId === id).map((l) => l.id)
      auctions.value = auctions.value.filter((a) => a.id !== id)
      lots.value = lots.value.filter((l) => l.auctionId !== id)
      bids.value = bids.value.filter((b) => !lotIds.includes(b.lotId))
      autoBids.value = autoBids.value.filter((a) => !lotIds.includes(a.lotId))
      awards.value = awards.value.filter((a) => !lotIds.includes(a.lotId))
    }

    // ---- Lotes ----------------------------------------------------------
    function saveLot(patch: Partial<Lot> & { id?: number }): Lot {
      const list = lots.value
      if (patch.id) {
        const updated = list.map((l) => (l.id === patch.id ? { ...l, ...patch } : l))
        lots.value = updated
        return updated.find((l) => l.id === patch.id)!
      }
      const title = patch.title ?? 'Novo lote'
      const auctionId = patch.auctionId ?? auctions.value[0]?.id ?? 1
      const siblings = list.filter((l) => l.auctionId === auctionId)
      const id = nextId(list)
      const created: Lot = {
        id,
        slug: patch.slug || slugify(title) || `lote-${id}`,
        auctionId,
        number: patch.number ?? siblings.length + 1,
        title,
        description: patch.description ?? '',
        report: patch.report ?? '',
        categoryId: patch.categoryId ?? categories.value[0]?.id ?? 1,
        seeds: patch.seeds ?? [`lote-${slugify(title)}`],
        startPrice: patch.startPrice ?? 1000,
        increment: patch.increment ?? 100,
        reservePrice: patch.reservePrice ?? null,
        closesAt:
          patch.closesAt ??
          auctions.value.find((a) => a.id === auctionId)?.closesAt ??
          new Date(Date.now() + 7 * 86_400_000).toISOString(),
        status: patch.status ?? 'aberto',
        views: patch.views ?? 0,
        watchers: patch.watchers ?? 0,
      }
      lots.value = [...list, created]
      return created
    }

    function removeLot(id: number) {
      lots.value = lots.value.filter((l) => l.id !== id)
      bids.value = bids.value.filter((b) => b.lotId !== id)
      autoBids.value = autoBids.value.filter((a) => a.lotId !== id)
      awards.value = awards.value.filter((a) => a.lotId !== id)
    }

    // ---- Lances ---------------------------------------------------------
    function placeBid({ lotId, bidderId, amount, maxAmount = null }: PlaceBidInput): BidResult {
      const lot = lots.value.find((l) => l.id === lotId)
      if (!lot) return { ok: false, error: 'closed' }

      const auction = auctions.value.find((a) => a.id === lot.auctionId)
      if (!auction) return { ok: false, error: 'closed' }

      const closed =
        lot.status !== 'aberto' || auction.status !== 'aberto' || new Date(lot.closesAt).getTime() <= Date.now()
      if (closed) return { ok: false, error: 'closed' }

      const bidder = bidders.value.find((b) => b.id === bidderId)
      if (bidder?.blocked) return { ok: false, error: 'blocked' }
      if (bidder && !bidder.auctionIds.includes(auction.id)) return { ok: false, error: 'not-enabled' }

      // Regra central: o lance precisa alcançar o lance atual + incremento
      // (ou o preço inicial, quando o lote ainda não recebeu lance).
      const minimum = minimumBid(lot, bids.value)
      if (amount < minimum) return { ok: false, error: 'below-minimum', minimum }

      if (bidder?.limit != null && amount > bidder.limit) {
        return { ok: false, error: 'over-limit', limit: bidder.limit }
      }

      const bid: Bid = {
        id: nextId(bids.value),
        lotId,
        bidderId,
        amount,
        at: new Date().toISOString(),
        auto: false,
        canceled: false,
      }

      let nextAutoBids = autoBids.value
      if (maxAmount != null && maxAmount >= amount) {
        const existing = nextAutoBids.find((a) => a.lotId === lotId && a.bidderId === bidderId)
        nextAutoBids = existing
          ? nextAutoBids.map((a) => (a === existing ? { ...a, maxAmount } : a))
          : [
              ...nextAutoBids,
              { id: nextId(nextAutoBids), lotId, bidderId, maxAmount, createdAt: new Date().toISOString() },
            ]
      }

      const run = runAutoBids(lot, [...bids.value, bid], nextAutoBids)
      bids.value = run.bids
      autoBids.value = nextAutoBids
      return { ok: true, bid, autoBids: run.created }
    }

    function cancelBid(bidId: number) {
      const target = bids.value.find((b) => b.id === bidId)
      if (!target || target.canceled) return

      const next = bids.value.map((b) => (b.id === bidId ? { ...b, canceled: true } : b))
      const lot = lots.value.find((l) => l.id === target.lotId)
      if (!lot) {
        bids.value = next
        return
      }

      // Cancelar um lance recalcula o preço atual e, se o lote já estava
      // arrematado, também o arremate e o "ganhando".
      if (lot.status !== 'arrematado') {
        bids.value = next
        return
      }

      const auction = auctions.value.find((a) => a.id === lot.auctionId)!
      const settled = settleLot(lot, next, auction, lot.closesAt)
      const previous = awards.value.find((a) => a.lotId === lot.id)

      bids.value = next
      lots.value = lots.value.map((l) => (l.id === lot.id ? settled.lot : l))
      awards.value = settled.award
        ? awards.value.some((a) => a.lotId === lot.id)
          ? awards.value.map((a) =>
              a.lotId === lot.id
                ? { ...settled.award!, payment: previous?.payment ?? 'pendente', paidAt: previous?.paidAt ?? null }
                : a
            )
          : [...awards.value, settled.award]
        : awards.value.filter((a) => a.lotId !== lot.id)
    }

    function setAutoBid(lotId: number, bidderId: number, maxAmount: number | null) {
      const list = autoBids.value
      if (maxAmount === null) {
        autoBids.value = list.filter((a) => !(a.lotId === lotId && a.bidderId === bidderId))
        return
      }
      const existing = list.find((a) => a.lotId === lotId && a.bidderId === bidderId)
      autoBids.value = existing
        ? list.map((a) => (a === existing ? { ...a, maxAmount } : a))
        : [...list, { id: nextId(list), lotId, bidderId, maxAmount, createdAt: new Date().toISOString() }]
    }

    function autoBidOf(lotId: number, bidderId: number): AutoBid | undefined {
      return autoBids.value.find((a) => a.lotId === lotId && a.bidderId === bidderId)
    }

    // ---- Encerramento ---------------------------------------------------
    function closeLot(lotId: number) {
      const lot = lots.value.find((l) => l.id === lotId)
      if (!lot || lot.status !== 'aberto') return
      const auction = auctions.value.find((a) => a.id === lot.auctionId)!
      const settled = settleLot(lot, bids.value, auction, new Date().toISOString())
      lots.value = lots.value.map((l) => (l.id === lotId ? settled.lot : l))
      if (settled.award) awards.value = [...awards.value.filter((a) => a.lotId !== lotId), settled.award]
    }

    /** Encerra tudo que já venceu; devolve os ids dos lotes encerrados agora. */
    function settleDue(now: number): number[] {
      const closed: number[] = []
      const at = new Date(now).toISOString()
      const before = auctions.value

      // 1) Pregões agendados que chegaram na hora de abrir.
      let nextAuctions = before.map((a) =>
        a.status === 'agendado' && new Date(a.opensAt).getTime() <= now ? { ...a, status: 'aberto' as const } : a
      )

      // 2) Lotes vencidos de pregões abertos.
      const openAuctions = new Set(nextAuctions.filter((a) => a.status === 'aberto').map((a) => a.id))
      let nextLots = lots.value
      let nextAwards = awards.value

      for (const lot of lots.value) {
        if (lot.status !== 'aberto') continue
        if (!openAuctions.has(lot.auctionId)) continue
        if (new Date(lot.closesAt).getTime() > now) continue

        const auction = nextAuctions.find((a) => a.id === lot.auctionId)!
        const settled = settleLot(lot, bids.value, auction, at)
        nextLots = nextLots.map((l) => (l.id === lot.id ? settled.lot : l))
        if (settled.award) nextAwards = [...nextAwards.filter((a) => a.lotId !== lot.id), settled.award]
        closed.push(lot.id)
      }

      // 3) Pregão cujo prazo terminou e não tem mais lote aberto.
      nextAuctions = nextAuctions.map((a) => {
        if (a.status !== 'aberto') return a
        const stillOpen = nextLots.some((l) => l.auctionId === a.id && l.status === 'aberto')
        const finished = new Date(a.closesAt).getTime() <= now
        return !stillOpen && finished ? { ...a, status: 'encerrado' as const } : a
      })

      const auctionsChanged = nextAuctions.some((a, i) => a.status !== before[i]?.status)
      if (!closed.length && !auctionsChanged) return []

      lots.value = nextLots
      awards.value = nextAwards
      auctions.value = nextAuctions
      return closed
    }

    // ---- Participantes e arremates --------------------------------------
    function saveBidder(patch: Partial<Bidder> & { id?: number }): Bidder {
      const list = bidders.value
      if (patch.id) {
        const updated = list.map((b) => (b.id === patch.id ? { ...b, ...patch } : b))
        bidders.value = updated
        return updated.find((b) => b.id === patch.id)!
      }
      const created: Bidder = {
        id: nextId(list),
        name: patch.name ?? 'Novo participante',
        email: patch.email ?? '',
        avatar: patch.avatar ?? '',
        document: patch.document ?? '',
        joinedAt: patch.joinedAt ?? new Date().toISOString(),
        limit: patch.limit ?? null,
        blocked: patch.blocked ?? false,
        auctionIds: patch.auctionIds ?? [],
      }
      bidders.value = [...list, created]
      return created
    }

    function toggleBlocked(id: number) {
      bidders.value = bidders.value.map((b) => (b.id === id ? { ...b, blocked: !b.blocked } : b))
    }

    function toggleEnrollment(bidderId: number, auctionId: number) {
      bidders.value = bidders.value.map((b) =>
        b.id === bidderId
          ? {
              ...b,
              auctionIds: b.auctionIds.includes(auctionId)
                ? b.auctionIds.filter((id) => id !== auctionId)
                : [...b.auctionIds, auctionId].sort((x, y) => x - y),
            }
          : b
      )
    }

    function setPayment(lotId: number, payment: PaymentStatus) {
      awards.value = awards.value.map((a) =>
        a.lotId === lotId
          ? { ...a, payment, paidAt: payment === 'pago' ? (a.paidAt ?? new Date().toISOString()) : null }
          : a
      )
    }

    function reset() {
      const fresh = seedData()
      categories.value = fresh.categories
      auctioneers.value = fresh.auctioneers
      auctions.value = fresh.auctions
      lots.value = fresh.lots
      bids.value = fresh.bids
      autoBids.value = fresh.autoBids
      bidders.value = fresh.bidders
      awards.value = fresh.awards
      seededAt.value = fresh.seededAt
    }

    return {
      categories,
      auctioneers,
      auctions,
      lots,
      bids,
      autoBids,
      bidders,
      awards,
      seededAt,
      saveAuction,
      removeAuction,
      saveLot,
      removeLot,
      placeBid,
      cancelBid,
      setAutoBid,
      autoBidOf,
      closeLot,
      settleDue,
      saveBidder,
      toggleBlocked,
      toggleEnrollment,
      setPayment,
      reset,
    }
  },
  {
    persist: {
      key: 'au-data',
      pick: ['categories', 'auctioneers', 'auctions', 'lots', 'bids', 'autoBids', 'bidders', 'awards', 'seededAt'],
      // Semente antiga = cronômetros todos vencidos: melhor recomeçar.
      // O `$persist` é obrigatório aqui: o plugin só assina as mutações depois
      // do `afterHydrate`, então sem ele a base velha continuaria no storage.
      afterHydrate(ctx) {
        const store = ctx.store as unknown as { seededAt: number; reset: () => void; $persist?: () => void }
        if (Date.now() - store.seededAt > SEED_TTL_MS) {
          store.reset()
          store.$persist?.()
        }
      },
    },
  }
)
