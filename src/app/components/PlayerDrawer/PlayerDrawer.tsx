import { Link } from 'react-router-dom'
import { FileText, Dumbbell, User } from 'lucide-react'
import type { MockPlayer } from '../../../mocks/game'
import { getPlayerInitials, getPlayerTopAttributes, getPositionLabel } from '../../../mocks/playerDetails'
import { buildPlayerProfilePath } from '../../player/playerNavigation'
import type { PlayerListQuery, PlayerOriginId } from '../../player/playerNavigation.types'
import { Drawer } from '../../../components/ui/Drawer'
import { Avatar, AvatarFallback } from '../../../components/ui/shadcn/avatar'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Button } from '../../../components/ui/shadcn/button'
import { Progress } from '../../../components/ui/shadcn/progress'
import { Separator } from '../../../components/ui/shadcn/separator'
import { MoraleBar } from '../PagePrimitives'
import { ScrollArea } from '../../../components/ui/shadcn/scroll-area'

export interface PlayerDrawerProps {
  player: MockPlayer | null
  open: boolean
  onOpenChange: (open: boolean) => void
  origin?: PlayerOriginId
  listQuery?: PlayerListQuery
}

export function PlayerDrawer({
  player,
  open,
  onOpenChange,
  origin = 'squad',
  listQuery = { q: '', pos: '', page: 1, tab: '' },
}: PlayerDrawerProps) {
  if (!player) return null

  const topAttributes = getPlayerTopAttributes(player)
  const initials = getPlayerInitials(player.name)
  const profilePath = buildPlayerProfilePath(player.id, origin, listQuery)

  const close = () => onOpenChange(false)

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Jogador">
      <ScrollArea className="flex-1">
        <div className="space-y-6 p-5">
          <div className="flex flex-col items-center text-center">
            <Avatar className="size-24 border-2 border-[var(--color-brand)]/40">
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <h3 className="type-club-name mt-4">{player.name}</h3>
            <p className="type-caption text-[var(--color-muted)]">
              {player.age} anos · {player.nationality}
            </p>
            <Badge variant="outline" className="mt-3">
              {getPositionLabel(player.position)}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-3 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">OVR</p>
              <p className="type-stat-lg mt-1 text-[var(--color-brand)]">{player.overall}</p>
            </div>
            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-3 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">Cond.</p>
              <p className="type-stat-lg mt-1">{player.fitness}%</p>
            </div>
            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-3 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">Moral</p>
              <p className="type-stat-lg mt-1">{player.morale}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="mb-2 flex justify-between type-caption">
                <span className="text-[var(--color-muted)]">Condicionamento</span>
                <span>{player.fitness}%</span>
              </div>
              <Progress value={player.fitness} />
            </div>
            <div>
              <p className="type-caption mb-2 text-[var(--color-muted)]">Moral</p>
              <MoraleBar value={player.morale} />
            </div>
          </div>

          <Separator />

          <div>
            <p className="type-section-title mb-4 text-[var(--color-muted)]">Top 5 atributos</p>
            <ul className="space-y-3">
              {topAttributes.map((attr) => (
                <li key={attr.label} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 type-body-sm text-[var(--color-muted-variant)]">{attr.label}</span>
                  <Progress value={attr.value * 5} className="flex-1" />
                  <span className="w-6 text-right text-sm font-bold tabular-nums">{attr.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollArea>

      <div className="border-t border-[var(--color-edge)] bg-[var(--color-panel-2)] p-5">
        <p className="type-micro-label mb-3 text-[var(--color-muted)]">Ações rápidas</p>
        <div className="flex flex-col gap-2">
          <Button asChild className="w-full justify-start gap-2" onClick={close}>
            <Link to={profilePath}>
              <User className="size-4" />
              Ver perfil completo
            </Link>
          </Button>
          <Button asChild variant="secondary" className="w-full justify-start gap-2" onClick={close}>
            <Link to="/training">
              <Dumbbell className="size-4" />
              Treino individual
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2">
            <FileText className="size-4" />
            Contrato
          </Button>
        </div>
      </div>
    </Drawer>
  )
}
