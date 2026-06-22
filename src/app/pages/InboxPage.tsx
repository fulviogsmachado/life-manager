import { useMemo } from 'react'
import { Check } from 'lucide-react'
import { PageHeader } from '../components/PagePrimitives'
import { DecisionQueue } from '../components/DecisionQueue'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'
import { ScrollArea } from '../../components/ui/shadcn/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/shadcn/tabs'
import {
  filterInboxMessages,
  inboxCategoryLabels,
  inboxFilterTabs,
  type InboxFilterTab,
} from '../inbox/inboxFilters'
import {
  selectAllInboxMessages,
  selectDecisionById,
  selectPendingDecisionCount,
  selectUnreadInboxCount,
  useGameDayStore,
} from '../state/gameDayStore'
import type { InboxMessage } from '../state/gameDay.types'

const priorityLabels = {
  critical: 'Crítico',
  high: 'Alto',
  medium: 'Médio',
} as const

function MessageList({
  filter,
  messages,
  onResolveDecision,
  onMarkRead,
  onMarkMiscRead,
}: {
  filter: InboxFilterTab
  messages: InboxMessage[]
  onResolveDecision: (decisionId: string) => void
  onMarkRead: (decisionId: string) => void
  onMarkMiscRead: (messageId: string) => void
}) {
  const world = useGameDayStore((s) => s.world)
  const items = filterInboxMessages(messages, filter)

  if (items.length === 0) {
    return (
      <p className="type-body-sm px-6 py-8 text-center text-[var(--color-muted)]">
        Nenhuma mensagem nesta categoria.
      </p>
    )
  }

  return (
    <ScrollArea className="h-[calc(100vh-16rem)]">
      <ul className="divide-y divide-[var(--color-edge)]">
        {items.map((msg) => {
          const linkedDecision = msg.decisionId ? selectDecisionById(world, msg.decisionId) : undefined

          return (
            <li key={msg.id}>
              <div
                className={`flex w-full flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between ${
                  msg.unread ? 'bg-[var(--color-brand)]/5' : ''
                }`}
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left transition hover:opacity-90"
                  onClick={() => {
                    if (msg.decisionId) onMarkRead(msg.decisionId)
                    else if (msg.unread) onMarkMiscRead(msg.id)
                  }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {msg.unread && <span className="size-2 rounded-full bg-[var(--color-brand)]" />}
                    <span className="font-medium">{msg.subject}</span>
                    <Badge variant="secondary">{inboxCategoryLabels[msg.category]}</Badge>
                    {linkedDecision && (
                      <Badge
                        variant={
                          linkedDecision.priority === 'critical'
                            ? 'destructive'
                            : linkedDecision.priority === 'high'
                              ? 'warning'
                              : 'secondary'
                        }
                      >
                        {priorityLabels[linkedDecision.priority]}
                      </Badge>
                    )}
                  </div>
                  <p className="type-caption mt-1 text-[var(--color-muted)]">De: {msg.from}</p>
                  <p className="type-body-sm mt-2 line-clamp-2 text-[var(--color-muted-variant)]">
                    {msg.preview}
                  </p>
                  {linkedDecision && (
                    <p className="type-caption mt-2 text-[var(--color-warn)]">{linkedDecision.deadline}</p>
                  )}
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="type-caption text-[var(--color-muted)]">{msg.date}</span>
                  {msg.decisionId && (
                    <Button size="sm" variant="outline" onClick={() => onResolveDecision(msg.decisionId!)}>
                      <Check className="size-4" />
                      Resolver
                    </Button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </ScrollArea>
  )
}

export function InboxPage() {
  const world = useGameDayStore((s) => s.world)
  const decisions = world.decisions
  const pendingCount = selectPendingDecisionCount(world)
  const unreadCount = selectUnreadInboxCount(world)
  const messages = useMemo(() => selectAllInboxMessages(world), [world])
  const resolveDecision = useGameDayStore((s) => s.resolveDecision)
  const markDecisionRead = useGameDayStore((s) => s.markDecisionRead)
  const markMiscMessageRead = useGameDayStore((s) => s.markMiscMessageRead)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Caixa de Entrada"
        subtitle={`${pendingCount} decisão(ões) pendente(s) · ${unreadCount} mensagem(ns) não lida(s)`}
      />

      <div className="space-y-6 px-6 pt-6 md:px-8">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-[var(--color-brand)]">Decisões pendentes</CardTitle>
            <Badge variant="destructive" className="tabular-nums">
              {pendingCount}
            </Badge>
          </CardHeader>
          <CardContent>
            <DecisionQueue
              decisions={decisions}
              onResolve={resolveDecision}
              emptyMessage="Nenhuma decisão pendente — resolva itens pelo Escritório ou pelas mensagens abaixo."
            />
          </CardContent>
        </Card>

        <Card className="border-0 bg-transparent shadow-none">
          <CardContent className="p-0">
            <Tabs defaultValue="all">
              <div className="border-b border-[var(--color-edge)] pb-4">
                <TabsList>
                  {inboxFilterTabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {inboxFilterTabs.map((tab) => (
                <TabsContent key={tab.value} value={tab.value}>
                  <MessageList
                    filter={tab.value}
                    messages={messages}
                    onResolveDecision={resolveDecision}
                    onMarkRead={markDecisionRead}
                    onMarkMiscRead={markMiscMessageRead}
                  />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
