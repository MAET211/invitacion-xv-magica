/**
 * CONFIGURACIÓN CENTRAL DE LA INVITACIÓN DE XV AÑOS — PALETA "AURORA ROSA"
 * Edita únicamente los valores de este archivo para personalizar
 * nombres, destinatario, fechas, fotos y contacto.
 */
window.XV_CONFIG = {
  quinceanera: {
    nombrePortada: "María Guadalupe",
    apellidoPortada: "Estrada Torrentes",
    subtituloPortada: "XV AÑOS",
    nombreHeroLinea1: "MARÍA GUADALUPE",
    nombreHeroLinea2: "ESTRADA TORRENTES",
    inicialesSello: "MG",
    textoCurvoSello: "TOCA PARA ABRIR"
  },

  eventoPrincipal: {
    // Nacimiento: 30/01/2012 · Conmemoración XV Años: 6 de febrero de 2027, 8:00 p.m.
    fechaNacimiento: "30 · 01 · 2012",
    fechaCuentaRegresivaISO: "2027-02-06T20:00:00-05:00",
    fechaHero: "06 · 02 · 2027  |  8:00 P.M.",
    lugarHero: "Parque Club del Norte",
    lugarMapsUrl: "https://maps.google.com/?q=Parque+Club+del+Norte"
  },

  introMagica: {
    titulo: "Un reino de cristal y luz está por despertar",
    subtitulo: "Para celebrar mis XV años",
    textoSaltar: "Saltar intro"
  },

  familiaYDestinatario: {
    frasePrincipal:
      "\"Damos gracias a Dios por aquel 30 de enero de 2012, cuando comenzó una hermosa historia, tejida con polvo de estrellas e ilusiones de cristal. Hoy, al celebrar sus quince años, queremos compartir este momento tan especial en compañía de ustedes, quienes hacen parte de esta alegría.\"",
    padresTitulo: "CON LA BENDICIÓN DE DIOS Y LA DE MIS PADRES",
    padres: ["Wilson de Jesús Estrada", "Lina Constanza Torrentes"],
    destinatarioTitulo: "INVITACIÓN ESPECIAL PARA",
    destinatarioNombre: "Olga Lucía Herrera y Álvaro José Tocancipá",
    destinatarioPases: "Número de invitados: 2"
  },

  hero: {
    imagen: "assets/hero-vestido.jpg",
    imagenAlt: "María Guadalupe Estrada Torrentes con su vestido lila bordado de XV años"
  },

  historia: {
    titulo: "MI HISTORIA",
    texto:
      "Entre sonrisas, aprendizajes, momentos especiales y experiencias inolvidables, he ido construyendo una historia llena de magia. Cada recuerdo guarda un pedacito de quien soy y de todo lo hermoso que ha sido crecer.",
    galeria: [
      {
        src: "assets/historia-1-bebe.jpg",
        alt: "María Guadalupe recién nacida",
        caption: "30 de enero, 2012 · Mi llegada al mundo"
      },
      {
        src: "assets/historia-2-silla.jpg",
        alt: "María Guadalupe bebé sentada en su silla de madera",
        caption: "Mis primeros pasitos y sonrisas"
      },
      {
        src: "assets/historia-3-mariposas.jpg",
        alt: "María Guadalupe rodeada de mariposas",
        caption: "Creciendo entre mariposas y sueños"
      },
      {
        src: "assets/historia-sanjuanero.jpg",
        alt: "María Guadalupe con traje típico de Sanjuanero, corona y flores azules",
        caption: "Le pedimos a Dios que multiplique tus talentos y cuide tus pasos"
      },
      {
        src: "assets/historia-4-grado.jpg",
        alt: "María Guadalupe en su graduación de noveno grado Promoción Social 2026",
        caption: "Mi grado de 9° · Promoción Social 2026"
      }
    ]
  },

  regalos: {
    titulo: "REGALOS",
    subtitulo: "Lluvia de sobres",
    mensaje:
      "Tu presencia en esta noche mágica es mi mayor regalo. Si deseas tener un detalle especial conmigo, contaremos con lluvia de sobres en el salón o puedes hacerlo por transferencia:",
    llaves: [
      { etiqueta: "Llave Nequi:", valor: "@NEQUIMIG95530" },
      { etiqueta: "Cuenta Nu:", valor: "93875768" }
    ],
    imagenFinal: "assets/castillo-aurora.jpg",
    imagenFinalAlt: "Palacio de cristal en lavanda luminosa Aurora Rosa"
  },

  rsvp: {
    titulo: "RSVP",
    fechaLimiteTexto: "Confírmanos tu asistencia antes del 25 de enero, 2027.",
    notaContacto:
      "Si necesitas confirmar tu asistencia o tienes alguna duda, contáctanos al 322 356 6339.",
    whatsappNumero: "573223566339"
  },

  musica: {
    // Opcional: coloca aquí la ruta a un MP3 (ej. "assets/vals.mp3").
    // Si se deja vacío, la página reproduce una melodía mágica de arpa/celesta integrada.
    audioUrl: "assets/bailan-las-flores.mp3"
  }
};
