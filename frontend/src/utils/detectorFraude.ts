import type { ResultadoAnalisis, SenalDetectada } from '../types/prevencion'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes
}

function contiene(texto: string, terminos: string[]): boolean {
  return terminos.some((t) => texto.includes(t))
}

function contieneAlguno(texto: string, lista: string[]): boolean {
  return lista.some((t) => texto.includes(t))
}

// ---------------------------------------------------------------------------
// Definición de reglas
// Cada regla devuelve una SenalDetectada | null.
// Las reglas que involucran instituciones requieren al menos una señal
// adicional de acción sensible para activarse.
// ---------------------------------------------------------------------------

type Regla = (texto: string) => SenalDetectada | null

// — Urgencia artificial —
const reglaUrgencia: Regla = (t) => {
  const terminos = [
    'actua ahora', 'actúa ahora',
    'expira hoy', 'expira en',
    'ultimas horas', 'últimas horas',
    'ultimo dia', 'último día',
    'antes de que sea tarde',
    'respond', // "responde ya", "responda inmediatamente"
    'inmediatamente',
    'de inmediato',
    'sin demora',
    'tiempo limitado',
    'solo hoy',
    'vence hoy',
    'vencera hoy',
  ]
  if (contiene(t, terminos)) {
    return {
      categoria: 'Urgencia artificial',
      descripcion:
        'El mensaje intenta presionarte para que actúes rápido, sin darte tiempo de pensar o verificar.',
    }
  }
  return null
}

// — Solicitud de datos sensibles —
// Detecta la presencia de términos de datos confidenciales en el texto.
// Se excluyen frases educativas que usan verbos de advertencia ("nunca compartas",
// "no compartas", "no entregues", "protege tu") junto al dato sensible,
// porque su intención es la opuesta: proteger al usuario.
// Ver también reglaSolicitudEntrega, que activa riesgo alto cuando hay
// instrucción explícita de proporcionar o enviar esos datos.
const reglaDatosSensibles: Regla = (t) => {
  const terminos = [
    'contrasena', 'contraseña',
    'clave de acceso',
    ' nip ',
    'tu nip',
    'numero de tarjeta', 'número de tarjeta',
    'datos bancarios',
    'cuenta clabe', 'clabe interbancaria',
    'codigo de verificacion', 'código de verificación',
    'codigo de seguridad', 'código de seguridad',
    'token de acceso',
    'pin de', ' pin ',
    'tu pin',
    'numero de cuenta', 'número de cuenta',
    'cvv', 'cvc',
    'tarjeta de coordenadas',
    'coordenadas bancarias',
    'copia de tu tarjeta',
    'foto de tu tarjeta',
    'fotografia de tu tarjeta', 'fotografía de tu tarjeta',
    'imagen de tu tarjeta',
    'tarjeta bancaria',
    'clave bancaria',
    'claves bancarias',
    'numero de seguridad', 'número de seguridad',
  ]

  if (!contiene(t, terminos)) return null

  // Frases de advertencia educativa: si el texto contiene uno de estos
  // patrones, la mención del dato sensible es protectora, no solicitante.
  const advertenciasEducativas = [
    'nunca compartas',
    'no compartas',
    'no entregues',
    'no proporciones',
    'no reveles',
    'protege tu',
    'cuida tu',
    'no des tu',
    'nadie debe pedirte',
    'ningun banco',
    'ningún banco',
    'ningun servicio',
    'ningún servicio',
    'recuerda no',
    'evita compartir',
    'no escribas tu',
  ]

  if (contieneAlguno(t, advertenciasEducativas)) return null

  return {
    categoria: 'Solicitud de datos sensibles',
    descripcion:
      'El mensaje menciona información bancaria o credenciales confidenciales. Ningún banco ni institución legítima pide estos datos por mensaje, correo o llamada.',
  }
}

// — Solicitud de entrega de datos sensibles (regla prioritaria) —
// Se activa cuando el texto combina un término de datos sensibles con
// una instrucción explícita de proporcionarlos, enviarlos o fotografiarlos.
// Esta combinación es suficiente para elevar el nivel a alto por sí sola.
// Frases educativas como "nunca compartas tu NIP" no contienen verbos
// de entrega y no activan esta regla.
const reglaSolicitudEntrega: Regla = (t) => {
  const datosSensibles = [
    'nip', 'pin', 'contrasena', 'contraseña', 'clave', 'cvv', 'cvc',
    'coordenadas', 'tarjeta de coordenadas',
    'tarjeta bancaria', 'copia de tarjeta', 'foto de tarjeta',
    'fotografia de tarjeta', 'imagen de tarjeta',
    'numero de tarjeta', 'datos bancarios',
    'codigo de seguridad', 'token',
    'clabe', 'numero de cuenta',
  ]
  const verbosEntrega = [
    'envianos', 'envíanos',
    'envia', 'envía',
    'manda', 'mandanos', 'mándanos',
    'comparte', 'comparti',
    'proporcion', 'proporciona', 'proporcione',
    'ingresa', 'ingrese',
    'escribe', 'escriba',
    'adjunta', 'adjunte',
    'sube', 'suba',
    'toma una foto', 'toma foto',
    'fotografía', 'fotografia',
    'necesitamos que nos envie', 'necesitamos que nos envíe',
    'solicitamos', 'requerimos',
    'para verificar envia', 'para confirmar envia',
    'a este correo', 'a este email', 'a este whatsapp',
    'al siguiente correo', 'al correo',
    'por este medio',
  ]

  const tieneDato = contieneAlguno(t, datosSensibles)
  const tieneVerboEntrega = contieneAlguno(t, verbosEntrega)

  if (tieneDato && tieneVerboEntrega) {
    return {
      categoria: 'Solicitud de entrega de datos confidenciales',
      descripcion:
        'El mensaje pide que envíes, fotografíes o proporciones credenciales o datos bancarios. Las contraseñas, NIP, CVV y códigos de seguridad nunca deben compartirse por mensaje, correo ni llamada. La documentación para un trámite debe entregarse únicamente a través de los canales oficiales verificados de la institución.',
    }
  }
  return null
}

// — Solicitud genérica de información personal —
// Se activa cuando el mensaje pide datos personales de forma vaga, sin
// especificar un dato sensible concreto ni un canal verificable.
// Genera riesgo medio por sí sola. Se eleva a alto en la lógica de nivel
// si coincide con reglaDatosSensibles o reglaSolicitudEntrega.
// Se excluyen frases educativas del mismo modo que en las reglas anteriores.
const reglaSolicitudGenerica: Regla = (t) => {
  const frases = [
    'envienos sus datos', 'envíenos sus datos',
    'envienos sus', 'envíenos sus',
    'envienos los datos', 'envíenos los datos',
    'proporcione su informacion', 'proporcione su información',
    'proporcione sus datos',
    'proporcionar su informacion', 'proporcionar su información',
    'confirme su identidad',
    'confirmar su identidad',
    'valide sus datos',
    'validar sus datos',
    'validar su identidad',
    'remita su documentacion', 'remita su documentación',
    'remita los documentos',
    'actualice su informacion', 'actualice su información',
    'actualice sus datos',
    'actualizar su informacion', 'actualizar su información',
    'actualizar sus datos personales',
    'para validar su identidad',
    'para verificar su identidad',
    'para confirmar su identidad',
    'necesitamos sus datos',
    'requerimos sus datos',
    'solicitamos sus datos',
    'envie su informacion', 'envíe su información',
    'envie sus datos', 'envíe sus datos',
    'mande sus datos',
    'mande su informacion', 'mande su información',
  ]

  if (!contiene(t, frases)) return null

  // Excluir frases educativas (misma lista que reglaDatosSensibles)
  const advertenciasEducativas = [
    'nunca compartas',
    'no compartas',
    'no entregues',
    'no proporciones',
    'no reveles',
    'protege tu',
    'cuida tu',
    'no des tu',
    'nadie debe pedirte',
    'ningun banco',
    'ningún banco',
    'ningun servicio',
    'ningún servicio',
    'recuerda no',
    'evita compartir',
    'no escribas tu',
    'nunca compartas tus datos',
    'no compartas tus datos',
  ]

  if (contieneAlguno(t, advertenciasEducativas)) return null

  return {
    categoria: 'Solicitud genérica de información personal',
    descripcion:
      'El mensaje solicita datos personales o documentación sin identificar claramente la institución ni un canal oficial verificable. Antes de responder, confirma quién te escribe por medios oficiales.',
  }
}

// — Amenaza o consecuencia negativa —
const reglaAmenaza: Regla = (t) => {
  const terminos = [
    'sera suspendida', 'será suspendida',
    'sera cancelada', 'será cancelada',
    'sera bloqueada', 'será bloqueada',
    'se bloqueara', 'se bloqueará',
    'orden de arresto',
    'mandato judicial',
    'accion legal', 'acción legal',
    'demanda',
    'multa si no',
    'perdera acceso', 'perderás acceso', 'perdera su acceso',
    'cuenta suspendida',
    'servicio interrumpido',
  ]
  if (contiene(t, terminos)) {
    return {
      categoria: 'Amenaza o consecuencia negativa',
      descripcion:
        'El mensaje usa amenazas de consecuencias graves para presionarte. Esta táctica es común en fraudes.',
    }
  }
  return null
}

// — Premio o sorteo —
const reglaPremio: Regla = (t) => {
  const frases = [
    'ganaste un', 'ganaste el',
    'eres el ganador', 'eres ganador',
    'has sido seleccionado',
    'fuiste elegido',
    'resultado del sorteo',
    'reclama tu premio',
    'recoge tu premio',
    'premio pendiente',
    'bono especial para ti',
    'recompensa exclusiva',
  ]
  if (contiene(t, frases)) {
    return {
      categoria: 'Premio o sorteo inesperado',
      descripcion:
        'El mensaje anuncia un premio o sorteo que no solicitaste. Esta es una táctica frecuente para obtener datos personales.',
    }
  }
  return null
}

// — Suplantación de institución + acción sensible —
// Solo se activa si menciona una institución Y además pide hacer algo
// (clic, actualizar, confirmar, etc.). Mencionar "SAT" o "IMSS" solo
// no es señal de fraude.
const reglaSuplantacion: Regla = (t) => {
  const instituciones = [
    'sat', 'imss', 'issste', 'infonavit', 'afore', 'consar',
    'banco de mexico', 'banxico',
    'bbva', 'banamex', 'santander', 'banorte', 'hsbc', 'scotiabank',
    'gobierno de mexico', 'gobierno federal',
    'secretaria de hacienda', 'shcp',
    'comision nacional', 'condusef', 'cnbv',
  ]
  const accionesSensibles = [
    'haz clic', 'haga clic', 'clic aqui', 'clic aquí',
    'accede al enlace', 'accede al link',
    'confirma tus datos', 'confirmar tus datos',
    'actualiza tu informacion', 'actualiza tu información',
    'verifica tu cuenta', 'verificar cuenta',
    'ingresa tus datos', 'ingresa tu informacion',
    'entra al portal', 'accede al portal',
    'descarga el formulario',
    'llena el formulario',
  ]
  const mencionaInstitucion = contieneAlguno(t, instituciones)
  const pidAccion = contieneAlguno(t, accionesSensibles)

  if (mencionaInstitucion && pidAccion) {
    return {
      categoria: 'Posible suplantación de institución',
      descripcion:
        'El mensaje menciona una institución oficial y te pide realizar una acción. Verifica directamente en el sitio oficial antes de hacer cualquier cosa.',
    }
  }
  return null
}

// — Patrones de phishing —
const reglaPhishing: Regla = (t) => {
  const terminos = [
    'haz clic aqui', 'haz clic aquí',
    'haga clic aqui', 'haga clic aquí',
    'accede al siguiente enlace',
    'entra al siguiente link',
    'descarga el archivo adjunto',
    'abre el archivo',
    'escanea el codigo qr', 'escanea el código qr',
    'para continuar haz clic',
    'para verificar haz clic',
  ]
  if (contiene(t, terminos)) {
    return {
      categoria: 'Patrón de phishing',
      descripcion:
        'El mensaje te dirige a hacer clic en un enlace o abrir un archivo. Esta es la técnica más común para robar información.',
    }
  }
  return null
}

// — URL con dominio inusual (señal informativa) —
// No se usa para elevar el nivel por sí sola, pero se reporta si existe.
const reglaUrlInusual: Regla = (t) => {
  const tldInusuales = ['.xyz', '.click', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.pw']
  const patronesSospechosos = [
    'actualizar-cuenta',
    'verificar-cuenta',
    'seguro-banco',
    'portal-seguro',
    'acceso-seguro',
    'verificacion-',
    'confirmacion-',
  ]
  const tieneUrlInusual =
    contieneAlguno(t, tldInusuales) || contieneAlguno(t, patronesSospechosos)

  if (tieneUrlInusual) {
    return {
      categoria: 'Enlace con características inusuales (informativo)',
      descripcion:
        'El mensaje contiene un enlace con características poco comunes. Esto no es prueba de fraude, pero conviene verificarlo antes de abrirlo.',
    }
  }
  return null
}

// ---------------------------------------------------------------------------
// Recomendaciones según nivel
// ---------------------------------------------------------------------------

const recomendacionesAlto: string[] = [
  'No respondas ni reenvíes este mensaje.',
  'No hagas clic en ningún enlace ni descargues archivos adjuntos.',
  'Nunca compartas contraseñas, NIP, CVV ni códigos de seguridad por mensaje, correo o llamada telefónica, sin importar quién lo solicite.',
  'Si el mensaje menciona un trámite o institución, accede únicamente desde el sitio web oficial de esa institución. No uses enlaces del mensaje.',
  'Si necesitas entregar documentación para un trámite, hazlo exclusivamente a través de los canales oficiales verificados de la institución.',
  'Bloquea al remitente desde tu teléfono o correo.',
  'Si ya compartiste una contraseña o clave, cámbiala cuanto antes entrando directamente al portal oficial de la institución.',
  'Si proporcionaste información bancaria, contacta de inmediato a tu banco usando el número que aparece en tu tarjeta o en su sitio web oficial.',
  'Puedes reportar mensajes fraudulentos en los canales oficiales de la CONDUSEF: www.condusef.gob.mx',
]

const recomendacionesMedio: string[] = [
  'Antes de responder o actuar, verifica que realmente estás en el portal oficial de la institución que menciona el mensaje.',
  'No compartas contraseñas, NIP, CVV ni códigos de seguridad con nadie por mensaje, correo o llamada.',
  'Si el trámite requiere que ingreses datos personales, hazlo únicamente dentro del sitio web oficial de la institución, no en respuesta a este mensaje.',
  'Si el mensaje menciona tu banco u otra institución, busca su número de contacto en tu tarjeta o en su sitio web oficial y llama para confirmar.',
  'Consulta con un familiar de confianza antes de tomar cualquier acción.',
  'Cuando tengas dudas, es mejor no actuar hasta confirmar.',
]

const recomendacionesBajo: string[] = [
  'Aunque no se detectaron señales conocidas, mantente alerta ante mensajes que no esperabas.',
  'Nunca compartas contraseñas, NIP ni códigos de verificación por ningún medio.',
  'Si tienes dudas sobre el remitente, verifica directamente con la institución usando sus canales oficiales.',
]

// ---------------------------------------------------------------------------
// Función principal
// ---------------------------------------------------------------------------

export function analizarMensaje(textoOriginal: string): ResultadoAnalisis {
  // Trabajamos solo con una versión normalizada; el original no se guarda.
  const t = normalizar(textoOriginal)

  const todasLasReglas: Regla[] = [
    reglaUrgencia,
    reglaDatosSensibles,
    reglaSolicitudEntrega,
    reglaSolicitudGenerica,
    reglaAmenaza,
    reglaPremio,
    reglaSuplantacion,
    reglaPhishing,
    reglaUrlInusual,
  ]

  const senales: SenalDetectada[] = todasLasReglas
    .map((regla) => regla(t))
    .filter((s): s is SenalDetectada => s !== null)

  // — Lógica de nivel —
  // Alto prioritario : solicitud explícita de entrega de datos sensibles.
  // Alto por combinación:
  //   · solicitud genérica + dato sensible (NIP, CVV, contraseña, etc.)
  //   · datos sensibles + otra señal no informativa
  //   · amenaza + suplantación
  //   · 3+ señales no informativas
  // Medio : 1–2 señales no informativas (incluye solicitud genérica sola).
  // Bajo  : sin señales, o solo la señal informativa de URL.

  const tieneSolicitudEntrega = senales.some(
    (s) => s.categoria === 'Solicitud de entrega de datos confidenciales'
  )
  const tieneDatosSensibles = senales.some(
    (s) => s.categoria === 'Solicitud de datos sensibles'
  )
  const tieneSolicitudGenerica = senales.some(
    (s) => s.categoria === 'Solicitud genérica de información personal'
  )
  const tieneUrgencia = senales.some(
    (s) => s.categoria === 'Urgencia artificial'
  )
  const tieneAmenaza = senales.some(
    (s) => s.categoria === 'Amenaza o consecuencia negativa'
  )
  const tieneSuplantacion = senales.some(
    (s) => s.categoria === 'Posible suplantación de institución'
  )
  const senalesNoInformativas = senales.filter(
    (s) => s.categoria !== 'Enlace con características inusuales (informativo)'
  )

  let nivel: ResultadoAnalisis['nivel']

  if (
    tieneSolicitudEntrega ||
    (tieneSolicitudGenerica && tieneDatosSensibles) ||
    (tieneSolicitudGenerica && (tieneUrgencia || tieneAmenaza)) ||
    (tieneDatosSensibles && senalesNoInformativas.length >= 2) ||
    (tieneAmenaza && tieneSuplantacion) ||
    senalesNoInformativas.length >= 3
  ) {
    nivel = 'alto'
  } else if (senalesNoInformativas.length >= 1) {
    nivel = 'medio'
  } else {
    nivel = 'bajo'
  }

  // — Resumen textual —
  const resumenPorNivel: Record<ResultadoAnalisis['nivel'], string> = {
    alto:
      'Este mensaje tiene varias características asociadas a fraudes digitales. Se recomienda no actuar y verificar por canales oficiales antes de hacer cualquier cosa.',
    medio:
      'Este mensaje tiene algunas características que conviene revisar con cuidado. No es necesariamente un fraude, pero es prudente verificar antes de actuar.',
    bajo:
      'No se detectaron señales conocidas de fraude en este mensaje. Esto no significa que sea completamente seguro.',
  }

  const recomendacionesPorNivel: Record<ResultadoAnalisis['nivel'], string[]> = {
    alto: recomendacionesAlto,
    medio: recomendacionesMedio,
    bajo: recomendacionesBajo,
  }

  return {
    nivel,
    senales,
    resumen: resumenPorNivel[nivel],
    recomendaciones: recomendacionesPorNivel[nivel],
    descargo:
      'Este análisis es orientativo y se basa en patrones conocidos. No reemplaza el juicio personal ni la consulta con expertos. Ante cualquier duda, verifica directamente con la institución involucrada.',
  }
}

// ---------------------------------------------------------------------------
// Pruebas internas — se ejecutan solo en desarrollo (import.meta.env.DEV)
// No envían datos a ningún servidor ni almacenan resultados.
// ---------------------------------------------------------------------------

if (import.meta.env.DEV) {
  const casos: Array<{ descripcion: string; texto: string; nivelEsperado: string }> = [
    // — Casos anteriores —
    {
      descripcion: 'Solicitud de tarjeta bancaria, coordenadas y PIN → alto',
      texto:
        'Estimado cliente, para validar su identidad necesitamos que nos envíe una fotografía de su tarjeta bancaria, su tarjeta de coordenadas y su NIP a este correo: soporte@banco-seguro.com',
      nivelEsperado: 'alto',
    },
    {
      descripcion: 'Solicitud de CVV y contraseña → alto',
      texto:
        'Por favor comparte tu CVV y contraseña para completar la verificación de tu cuenta.',
      nivelEsperado: 'alto',
    },
    {
      descripcion: 'Advertencia educativa con NIP → bajo',
      texto:
        'Recuerda: nunca compartas tu NIP con nadie, ni siquiera con empleados del banco. Tu seguridad es lo primero.',
      nivelEsperado: 'bajo',
    },
    {
      descripcion: 'Solo menciona Santander → bajo',
      texto:
        'Hola, llamé a Santander para preguntar por mi cuenta y me dijeron que todo está bien.',
      nivelEsperado: 'bajo',
    },
    {
      descripcion: 'Recordatorio cotidiano → bajo',
      texto:
        'Hola, te escribo para recordarte que mañana tenemos reunión a las 10. Por favor confirma si puedes asistir.',
      nivelEsperado: 'bajo',
    },
    // — Casos nuevos: solicitud genérica —
    {
      descripcion: 'Solicitud genérica de datos ("envíenos sus datos") → medio',
      texto:
        'Estimado usuario, envíenos sus datos para validar su identidad y continuar con el proceso.',
      nivelEsperado: 'medio',
    },
    {
      descripcion: 'Solicitud genérica + NIP → alto',
      texto:
        'Para validar su identidad, proporcione sus datos y su NIP en el siguiente formulario.',
      nivelEsperado: 'alto',
    },
    {
      descripcion: 'Solicitud genérica + urgencia → alto',
      texto:
        'Actualice su información personal de inmediato para evitar la suspensión de su servicio.',
      nivelEsperado: 'alto',
    },
    {
      descripcion: 'Advertencia educativa "nunca compartas tus datos personales" → bajo',
      texto:
        'Recuerda: nunca compartas tus datos personales con desconocidos. Tu privacidad es importante.',
      nivelEsperado: 'bajo',
    },
  ]

  let pasaron = 0
  let fallaron = 0

  casos.forEach(({ descripcion, texto, nivelEsperado }) => {
    const resultado = analizarMensaje(texto)
    const paso = resultado.nivel === nivelEsperado
    if (paso) {
      pasaron++
      console.log(`✅ ${descripcion}`)
    } else {
      fallaron++
      console.warn(
        `❌ ${descripcion}\n   Esperado: ${nivelEsperado} | Obtenido: ${resultado.nivel}\n   Señales: ${resultado.senales.map((s) => s.categoria).join(', ') || 'ninguna'}`
      )
    }
  })

  console.log(`\nDetectorFraude — pruebas: ${pasaron} pasaron, ${fallaron} fallaron.`)
}
