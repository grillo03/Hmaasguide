export type NivelRiesgo = 'bajo' | 'medio' | 'alto'

export interface SenalDetectada {
  descripcion: string
  categoria: string
}

export interface ResultadoAnalisis {
  nivel: NivelRiesgo
  senales: SenalDetectada[]
  resumen: string
  recomendaciones: string[]
  descargo: string
}
