import type { Skill } from '../types'

export const SKILLS: Skill[] = [
  {
    id: 'license_cbf_c',
    name: 'Licença CBF-C',
    type: 'license',
    requirements: {},
    effectDescription: 'Licença inicial para iniciar a carreira como técnico.',
  },
  {
    id: 'license_cbf_b',
    name: 'Licença CBF-B',
    type: 'license',
    requirements: {
      attributes: { tactics: 8 },
      prerequisiteSkillId: 'license_cbf_c',
      money: 8000,
      timeWeeks: 4,
    },
    effectDescription: 'Permite treinar clubes de porte médio.',
  },
  {
    id: 'license_cbf_a',
    name: 'Licença CBF-A',
    type: 'license',
    requirements: {
      attributes: { tactics: 12, squadManagement: 10 },
      prerequisiteSkillId: 'license_cbf_b',
      money: 40000,
      timeWeeks: 8,
    },
    effectDescription: 'Permite treinar clubes da Série A.',
  },
  {
    id: 'license_pro',
    name: 'Licença PRO',
    type: 'license',
    requirements: {
      attributes: { tactics: 16, leadership: 14 },
      prerequisiteSkillId: 'license_cbf_a',
      money: 120000,
      timeWeeks: 12,
    },
    effectDescription: 'Habilita os maiores clubes e seleções.',
  },
  {
    id: 'formation_433',
    name: 'Domínio do 4-3-3',
    type: 'formation',
    requirements: {
      attributes: { tactics: 6 },
      money: 3000,
      timeWeeks: 2,
    },
    effectDescription: 'Bônus ao jogar no 4-3-3.',
    bonus: { kind: 'formation_match_bonus', value: 5 },
  },
  {
    id: 'formation_442',
    name: 'Domínio do 4-4-2',
    type: 'formation',
    requirements: {
      attributes: { tactics: 6 },
      money: 3000,
      timeWeeks: 2,
    },
    effectDescription: 'Bônus ao jogar no 4-4-2.',
    bonus: { kind: 'formation_match_bonus', value: 5 },
  },
  {
    id: 'language_es',
    name: 'Espanhol Fluente',
    type: 'language',
    requirements: {
      attributes: { languages: 6 },
      money: 5000,
      timeWeeks: 6,
    },
    effectDescription: 'Melhora entrosamento com elenco hispânico.',
    bonus: { kind: 'squad_chemistry', value: 5 },
  },
  {
    id: 'language_en',
    name: 'Inglês Fluente',
    type: 'language',
    requirements: {
      attributes: { languages: 6 },
      money: 5000,
      timeWeeks: 6,
    },
    effectDescription: 'Melhora comunicação e mídia internacional.',
    bonus: { kind: 'squad_chemistry', value: 5 },
  },
  {
    id: 'language_de',
    name: 'Alemão Intermediário',
    type: 'language',
    requirements: {
      attributes: { languages: 8 },
      prerequisiteSkillId: 'language_en',
      money: 4500,
      timeWeeks: 8,
    },
    effectDescription: 'Facilita comunicação com staff e diretoria germânica.',
    bonus: { kind: 'squad_chemistry', value: 4 },
  },
]
