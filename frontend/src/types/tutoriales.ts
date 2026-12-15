export interface PasoTutorial {
  numero: number
  titulo: string
  descripcion: string
  consejo?: string
}

export type CategoriaTutorial =
  | 'Conectividad'
  | 'Aplicaciones'
  | 'Comunicaciones'
  | 'Internet'

export interface Tutorial {
  id: string
  categoria: CategoriaTutorial
  icono: string
  titulo: string
  descripcion: string
  tiempoEstimado: string
  requisitos: string[]
  pasos: PasoTutorial[]
  etiquetaDemostrativa: true
}
