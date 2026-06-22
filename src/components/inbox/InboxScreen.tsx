import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  GraduationCap,
  Inbox,
  Mail,
  Newspaper,
  Store,
  Users,
} from 'lucide-react'
import { CLUB_SIZE_LABELS, salaryForClub } from '../../data/contracts'
import { getLicenseLabel } from '../../logic/offers'
import { formatMoney } from '../../logic/progression'
import {
  countUnreadInTab,
  filterEventsByTab,
  getDefaultInboxTab,
  getInboxEventBody,
  getInboxEventHighlight,
  getInboxEventReference,
  getInboxEventSender,
  getInboxEventTimestamp,
  getInboxEventTitle,
  getInboxListPreview,
  getInboxTabEmptyMessage,
  INBOX_TABS,
  type InboxTab,
} from '../../logic/inboxDisplay'
import { formatGameDateLong } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'
import {
  InboxHighlightCard,
  InboxMessageListItem,
  InboxPanel,
  InboxSenderAvatar,
} from './InboxWidgets'

const TAB_ICONS = {
  diretoria: Building2,
  imprensa: Newspaper,
  jogadores: Users,
  cursos: GraduationCap,
  propostas: Mail,
  mercado: Store,
} as const

export function InboxScreen() {
  const events = useGameStore((state) => state.events)
  const readEventIds = useGameStore((state) => state.readEventIds)
  const currentDay = useGameStore((state) => state.currentDay)
  const currentClub = useGameStore((state) => state.currentClub)
  const pendingOffer = useGameStore((state) => state.pendingOffer)
  const markEventRead = useGameStore((state) => state.markEventRead)
  const acceptOffer = useGameStore((state) => state.acceptOffer)
  const declineOffer = useGameStore((state) => state.declineOffer)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.day - a.day || b.id.localeCompare(a.id)),
    [events],
  )

  const [activeTab, setActiveTab] = useState<InboxTab>(() =>
    getDefaultInboxTab(sortedEvents, readEventIds),
  )
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)

  const tabEvents = useMemo(
    () => filterEventsByTab(sortedEvents, activeTab),
    [sortedEvents, activeTab],
  )

  const selectedEvent =
    tabEvents.find((event) => event.id === selectedEventId) ?? tabEvents[0] ?? null

  const [prevTabEvents, setPrevTabEvents] = useState(tabEvents)
  if (tabEvents !== prevTabEvents) {
    setPrevTabEvents(tabEvents)
    if (tabEvents.length === 0) {
      setSelectedEventId(null)
    } else if (!selectedEventId || !tabEvents.some((event) => event.id === selectedEventId)) {
      setSelectedEventId(tabEvents[0].id)
    }
  }

  useEffect(() => {
    if (selectedEvent) {
      markEventRead(selectedEvent.id)
    }
  }, [selectedEvent, markEventRead])

  const handleSelectEvent = (eventId: string) => {
    setSelectedEventId(eventId)
    markEventRead(eventId)
  }

  const isActionableOffer = selectedEvent?.type === 'offer' && pendingOffer !== null

  return (
    <div className="flex h-full min-h-[calc(100svh-9rem)] flex-col px-4 py-5 md:px-6 md:py-6 lg:px-8">
      <header className="mb-5 shrink-0">
        <div className="inline-flex items-center gap-3 text-[var(--color-brand)]">
          <Inbox className="size-6" aria-hidden />
          <h1 className="type-page-title">Caixa de Entrada</h1>
        </div>
      </header>

      <nav className="mb-5 shrink-0 overflow-x-auto border-b border-[var(--color-edge)]">
        <ul className="flex min-w-max gap-1 pb-0">
          {INBOX_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id]
            const isActive = activeTab === tab.id
            const unread = countUnreadInTab(sortedEvents, tab.id, readEventIds)

            return (
              <li key={tab.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 border-b-2 px-4 py-3 transition ${
                    isActive
                      ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                      : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="type-nav whitespace-nowrap">{tab.label}</span>
                  {unread > 0 && (
                    <span className="rounded-full bg-[var(--color-brand)]/20 px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-brand)]">
                      {unread}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(280px,320px)_minmax(0,1fr)_minmax(280px,320px)]">
        <InboxPanel title="Recentes" className="max-h-80 xl:max-h-none">
          {tabEvents.length === 0 ? (
            <p className="type-body-sm p-4 text-[var(--color-muted)]">
              {getInboxTabEmptyMessage(activeTab)}
            </p>
          ) : (
            <div>
              {tabEvents.map((event) => (
                <InboxMessageListItem
                  key={event.id}
                  title={getInboxEventTitle(event)}
                  sender={getInboxEventSender(event, pendingOffer, currentClub)}
                  preview={getInboxListPreview(event)}
                  timestamp={getInboxEventTimestamp(event, currentDay)}
                  isSelected={selectedEvent?.id === event.id}
                  isUnread={!readEventIds.includes(event.id)}
                  onSelect={() => handleSelectEvent(event.id)}
                />
              ))}
            </div>
          )}
        </InboxPanel>

        <InboxPanel title="Mensagem" className="max-h-96 xl:max-h-none">
          {selectedEvent ? (
            <div className="space-y-5 p-5">
              <div>
                <h2 className="type-empty-title md:text-2xl">{getInboxEventTitle(selectedEvent)}</h2>
                <div className="mt-4 flex items-center gap-3">
                  <InboxSenderAvatar
                    label={getInboxEventSender(selectedEvent, pendingOffer, currentClub)}
                  />
                  <div>
                    <p className="type-body-medium font-sans">
                      {getInboxEventSender(selectedEvent, pendingOffer, currentClub)}
                    </p>
                    <p className="type-caption text-[var(--color-muted)]">
                      {getInboxEventReference(selectedEvent)} · {formatGameDateLong(selectedEvent.day)}
                    </p>
                  </div>
                </div>
              </div>

              {getInboxEventHighlight(selectedEvent, pendingOffer) && (
                <InboxHighlightCard
                  label={getInboxEventHighlight(selectedEvent, pendingOffer)!.label}
                  value={getInboxEventHighlight(selectedEvent, pendingOffer)!.value}
                />
              )}

              <div className="rounded-lg border border-[var(--color-edge)]/60 bg-[var(--color-panel)]/50 p-4">
                <p className="type-body-sm whitespace-pre-line font-sans leading-relaxed text-[var(--color-muted-variant)]">
                  {getInboxEventBody(selectedEvent, pendingOffer)}
                </p>
              </div>
            </div>
          ) : (
            <p className="type-body-sm p-5 text-[var(--color-muted)]">
              Selecione uma mensagem na lista para ler o conteúdo completo.
            </p>
          )}
        </InboxPanel>

        <InboxPanel title="Resposta da mensagem" className="max-h-80 xl:max-h-none">
          {selectedEvent ? (
            <div className="space-y-4 p-5">
              {isActionableOffer && pendingOffer ? (
                <>
                  <div className="space-y-2 font-sans">
                    <p className="type-body-sm text-[var(--color-muted-variant)]">
                      <span className="text-[var(--color-muted)]">Clube: </span>
                      {pendingOffer.name}
                    </p>
                    <p className="type-body-sm text-[var(--color-muted-variant)]">
                      <span className="text-[var(--color-muted)]">Porte: </span>
                      {CLUB_SIZE_LABELS[pendingOffer.size]}
                    </p>
                    <p className="type-body-sm text-[var(--color-muted-variant)]">
                      <span className="text-[var(--color-muted)]">Salário: </span>
                      <span className="font-semibold text-[var(--color-good)]">
                        {formatMoney(salaryForClub(pendingOffer))}
                      </span>
                    </p>
                    <p className="type-body-sm text-[var(--color-muted-variant)]">
                      <span className="text-[var(--color-muted)]">Licença: </span>
                      {getLicenseLabel(pendingOffer.requiredLicenseId)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 pt-2">
                    <Button variant="primary" onClick={() => acceptOffer(pendingOffer.id)}>
                      Aceitar proposta
                    </Button>
                    <Button variant="secondary" onClick={() => declineOffer()}>
                      Recusar proposta
                    </Button>
                  </div>
                </>
              ) : selectedEvent.type === 'side_job' ? (
                <>
                  <p className="type-body-sm font-sans text-[var(--color-muted-variant)]">
                    Esta oportunidade pode ser aceita na tela Carreira enquanto você estiver
                    desempregado.
                  </p>
                  <Button variant="secondary" onClick={() => setActiveScreen('career')}>
                    Ir para carreira
                  </Button>
                </>
              ) : selectedEvent.type === 'hired' ? (
                <>
                  <p className="type-body-sm font-sans text-[var(--color-muted-variant)]">
                    Revise elenco e escalação antes do próximo compromisso.
                  </p>
                  <Button variant="secondary" onClick={() => setActiveScreen('squad')}>
                    Abrir escalação
                  </Button>
                </>
              ) : selectedEvent.type === 'match' ? (
                <p className="type-body-sm font-sans text-[var(--color-muted-variant)]">
                  Resultado registrado. Continue avançando o tempo para preparar a próxima partida.
                </p>
              ) : selectedEvent.type === 'offer' ? (
                <p className="type-body-sm font-sans text-[var(--color-muted-variant)]">
                  Esta proposta não está mais ativa. Aguarde novas oportunidades ao avançar o tempo.
                </p>
              ) : (
                <p className="type-body-sm font-sans text-[var(--color-muted-variant)]">
                  Mensagem arquivada. Nenhuma ação necessária no momento.
                </p>
              )}
            </div>
          ) : (
            <p className="type-body-sm p-5 text-[var(--color-muted)]">
              Escolha uma mensagem para ver as opções de resposta.
            </p>
          )}
        </InboxPanel>
      </div>
    </div>
  )
}
