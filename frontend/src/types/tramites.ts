export interface Paso {
  numero: number
  titulo: string
  descripcion: string
  consejo?: string
}

export type Categoria = 'Gobierno' | 'Salud' | 'Finanzas' | 'Servicios'

export interface Tramite {
  id: string
  categoria: Categoria
  icono: string
  titulo: string
  descripcion: string
  tiempoEstimado: string
  nombreInstitucion: string
  urlOficial: string
  fechaVerificacion: string
  requisitos: string[]
  pasos: Paso[]
  notaImportante?: string
  etiquetaDemostrativa: true
}
