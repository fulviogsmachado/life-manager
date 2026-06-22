import type { MockPlayer } from './game'

export interface PlayerAttributePreview {
  label: string
  value: number
}

const ATTRIBUTE_LABELS = [
  'Velocidade',
  'Passe',
  'Finalização',
  'Marcação',
  'Decisão',
  'Resistência',
  'Drible',
  'Compostura',
  'Visão de jogo',
  'Antecipação',
] as const

const POSITION_LABELS: Record<string, string> = {
  GOL: 'Goleiro',
  ZAG: 'Zagueiro',
  LD: 'Lateral direito',
  LE: 'Lateral esquerdo',
  VOL: 'Volante',
  MEI: 'Meia',
  PD: 'Ponta direita',
  PE: 'Ponta esquerda',
  ATA: 'Atacante',
}

export function getPositionLabel(code: string): string {
  return POSITION_LABELS[code] ?? code
}

/** Top 5 atributos mockados — derivados do OVR e id do jogador. */
export function getPlayerTopAttributes(player: MockPlayer): PlayerAttributePreview[] {
  const seed = player.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)

  const attrs = ATTRIBUTE_LABELS.map((label, index) => {
    const jitter = (seed + index * 11) % 9
    const value = Math.min(20, Math.max(6, Math.round(player.overall / 5 + jitter - 3)))
    return { label, value }
  })

  return attrs.sort((a, b) => b.value - a.value).slice(0, 5)
}

export function getPlayerInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}
