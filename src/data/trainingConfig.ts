import type {
  IndividualTrainingFocus,
  TrainingIntensity,
  TrainingSessionType,
} from '../types/training.types'

export interface TrainingSessionOption {
  id: TrainingSessionType
  label: string
  shortLabel: string
  description: string
  tone: 'neutral' | 'brand' | 'warn' | 'good' | 'secondary'
}

export const TRAINING_SESSION_OPTIONS: TrainingSessionOption[] = [
  {
    id: 'rest',
    label: 'Descanso',
    shortLabel: 'Desc.',
    description: 'Recuperação total sem carga física.',
    tone: 'neutral',
  },
  {
    id: 'recovery',
    label: 'Recuperação',
    shortLabel: 'Rec.',
    description: 'Sessão leve para reduzir fadiga acumulada.',
    tone: 'good',
  },
  {
    id: 'physical',
    label: 'Físico',
    shortLabel: 'Fís.',
    description: 'Resistência, força e intensidade aeróbica.',
    tone: 'warn',
  },
  {
    id: 'technical',
    label: 'Técnico',
    shortLabel: 'Téc.',
    description: 'Controle, passe e fundamentos com bola.',
    tone: 'brand',
  },
  {
    id: 'tactical',
    label: 'Tático',
    shortLabel: 'Tát.',
    description: 'Posicionamento, transições e bloco compacto.',
    tone: 'secondary',
  },
  {
    id: 'shooting',
    label: 'Finalização',
    shortLabel: 'Fin.',
    description: 'Chutes, movimentação na área e definição.',
    tone: 'brand',
  },
  {
    id: 'set_pieces',
    label: 'Bolas paradas',
    shortLabel: 'BP',
    description: 'Escanteios, faltas e jogadas ensaiadas.',
    tone: 'secondary',
  },
  {
    id: 'team_cohesion',
    label: 'Entrosamento',
    shortLabel: 'Ent.',
    description: 'Integração do grupo e comunicação em campo.',
    tone: 'good',
  },
  {
    id: 'match_prep',
    label: 'Pré-jogo',
    shortLabel: 'PJ',
    description: 'Ativação leve e revisão do adversário.',
    tone: 'brand',
  },
]

export const TRAINING_INTENSITY_OPTIONS: {
  id: TrainingIntensity
  label: string
  description: string
}[] = [
  { id: 'light', label: 'Leve', description: 'Menos fadiga, evolução mais lenta.' },
  { id: 'normal', label: 'Normal', description: 'Equilíbrio entre carga e recuperação.' },
  { id: 'heavy', label: 'Pesado', description: 'Maior ganho, risco de cansaço.' },
]

export const INDIVIDUAL_FOCUS_OPTIONS: {
  id: IndividualTrainingFocus
  label: string
}[] = [
  { id: 'none', label: 'Sem foco extra' },
  { id: 'physical', label: 'Físico' },
  { id: 'technical', label: 'Técnico' },
  { id: 'tactical', label: 'Tático' },
  { id: 'goalkeeping', label: 'Goleiro' },
]

export const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const

export function getTrainingSessionOption(type: TrainingSessionType): TrainingSessionOption {
  return TRAINING_SESSION_OPTIONS.find((option) => option.id === type) ?? TRAINING_SESSION_OPTIONS[0]
}
