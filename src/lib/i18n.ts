export const SUPPORTED_LOCALES = ["en", "de", "ru", "es", "fr"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function localeHref(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return normalized;
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}

export const LOCALE_LABELS: Record<Locale, { code: string; nativeName: string }> = {
  en: { code: "EN", nativeName: "English" },
  de: { code: "DE", nativeName: "Deutsch" },
  ru: { code: "RU", nativeName: "Русский" },
  es: { code: "ES", nativeName: "Español" },
  fr: { code: "FR", nativeName: "Français" },
};

export interface Dictionary {
  brandName: string;
  nav: {
    home: string;
    guides: string;
    howToUse: string;
    createFont: string;
    contact: string;
    ourUsers: string;
    pricing: string;
    about: string;
    privacy: string;
    terms: string;
    signIn: string;
    account: string;
    menu: string;
  };
  hero: {
    title: string;
    subtitle: string;
    tutorialLink: string;
    readMore: string;
    readMoreBody: string;
    quickGuideTitle: string;
    quickSteps: [string, string, string];
  };
  studio: {
    regionLabel: string;
    documents: string;
    savedBrowser: string;
    savingCloud: string;
    shortcuts: string;
    downloadPages: string;
    paste: string;
    tryExample: string;
    importFile: string;
    noTextYet: string;
    pagesUpToDate: string;
    renderingPages: string;
    previewError: string;
    yourPages: string;
    resetSettings: string;
    textTab: string;
    pagesTab: string;
    marksMode: string;
    exitMarks: string;
    clearMarks: string;
  };
  sections: {
    printVsPhotoTitle: string;
    compareOutputModes: string;
    printTitle: string;
    printBody: string;
    photoTitle: string;
    photoBody: string;
    customizeTitle: string;
    exploreSettings: string;
    faqTitle: string;
    guidesTitle: string;
    allGuides: string;
    helpTitle: string;
    readEditorGuide: string;
    comparePlans: string;
  };
  contact: {
    title: string;
    subtitle: string;
    formTitle: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitButton: string;
    sending: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    compareTitle: string;
  };
}

const EN: Dictionary = {
  brandName: "ScriptSheet",
  nav: {
    home: "Home",
    guides: "Guides",
    howToUse: "How to use",
    createFont: "Create font",
    contact: "Contact",
    ourUsers: "Our users",
    pricing: "Pricing",
    about: "About",
    privacy: "Privacy policy",
    terms: "Terms of service",
    signIn: "Sign in",
    account: "Account",
    menu: "Menu",
  },
  hero: {
    title: "Turn typed text into handwritten pages",
    subtitle:
      "Write or paste notes, formulas, and tables, choose a paper style and handwriting font, and download print sheets or notebook photos.",
    tutorialLink: "See output modes",
    readMore: "Read formatting notes",
    readMoreBody:
      "ScriptSheet formats headings, lists, tables, LaTeX math, and inline marks using dynamic human handwriting blends onto real paper sheets. Everything is free to use with no sign-in required.",
    quickGuideTitle: "Quick guide",
    quickSteps: [
      "Type or paste your text in the editor",
      "Adjust handwriting, paper, and margins",
      "Download as PNG, JPG, ZIP, or PDF",
    ],
  },
  studio: {
    regionLabel: "Handwriting generator",
    documents: "Documents",
    savedBrowser: "Saved in this browser",
    savingCloud: "Saving draft...",
    shortcuts: "Keyboard shortcuts",
    downloadPages: "Download pages",
    paste: "Paste",
    tryExample: "Try an example",
    importFile: "Import a file",
    noTextYet: "No text yet",
    pagesUpToDate: "Pages up to date",
    renderingPages: "Rendering pages...",
    previewError: "Preview failed. Check your input or retry.",
    yourPages: "Your pages",
    resetSettings: "Reset all settings",
    textTab: "Text",
    pagesTab: "Pages",
    marksMode: "Marks",
    exitMarks: "Done drawing",
    clearMarks: "Clear marks",
  },
  sections: {
    printVsPhotoTitle: "Choose Print or Photo",
    compareOutputModes: "Compare output modes",
    printTitle: "Print",
    printBody:
      "Generate a flat top-down sheet for duplex printing or crisp PDF sharing. Adjust margins and line spacing to match your physical paper.",
    photoTitle: "Photo",
    photoBody:
      "Place your handwriting inside an angled spiral or hardcover notebook scene when you want a photographed study look.",
    customizeTitle: "Make the page your own",
    exploreSettings: "Explore editor settings",
    faqTitle: "Questions before you download",
    guidesTitle: "Guides",
    allGuides: "All guides",
    helpTitle: "Ready to create your sheet?",
    readEditorGuide: "Read the editor guide",
    comparePlans: "Open the Studio",
  },
  contact: {
    title: "Get in touch with ScriptSheet",
    subtitle:
      "Send questions about document formatting, dynamic handwriting styles, or custom font uploads.",
    formTitle: "Send a message",
    nameLabel: "Name",
    emailLabel: "Email",
    subjectLabel: "Subject",
    messageLabel: "Message",
    submitButton: "Send message",
    sending: "Sending message...",
  },
  pricing: {
    title: "Everything is free to use",
    subtitle:
      "Every handwriting blend, paper photograph, PDF/PNG/SVG/ZIP export, custom font upload, and document tool is unlocked for everyone with no account needed.",
    monthly: "Monthly",
    yearly: "Yearly",
    compareTitle: "Included capabilities",
  },
};

const DE: Dictionary = {
  ...EN,
  nav: {
    home: "Start",
    guides: "Anleitungen",
    howToUse: "Anwendung",
    createFont: "Schrift erstellen",
    contact: "Kontakt",
    ourUsers: "Nutzung",
    pricing: "Preise",
    about: "Über uns",
    privacy: "Datenschutz",
    terms: "Nutzungsbedingungen",
    signIn: "Anmelden",
    account: "Konto",
    menu: "Menü",
  },
  hero: {
    ...EN.hero,
    title: "Getippten Text in handgeschriebene Seiten verwandeln",
    subtitle:
      "Schreibe oder füge Notizen, Formeln und Tabellen ein, wähle Papier und Handschrift und lade Druckseiten oder Notizbuch-Szenen herunter.",
    tutorialLink: "Ausgabemodi ansehen",
    readMore: "Hinweise anzeigen",
    quickGuideTitle: "Kurzanleitung",
    quickSteps: [
      "Text im Editor eingeben oder einfügen",
      "Handschrift, Papier und Ränder anpassen",
      "Als PNG, JPG, ZIP oder PDF laden",
    ],
  },
  studio: {
    ...EN.studio,
    documents: "Dokumente",
    savedBrowser: "Im Browser gespeichert",
    shortcuts: "Tastenkürzel",
    downloadPages: "Seiten herunterladen",
    paste: "Einfügen",
    tryExample: "Beispiel testen",
    importFile: "Datei importieren",
    noTextYet: "Noch kein Text",
    pagesUpToDate: "Seiten aktuell",
    renderingPages: "Seiten werden erstellt...",
    yourPages: "Deine Seiten",
    resetSettings: "Einstellungen zurücksetzen",
    textTab: "Text",
    pagesTab: "Seiten",
  },
  sections: {
    ...EN.sections,
    printVsPhotoTitle: "Druck- oder Foto-Modus wählen",
    compareOutputModes: "Modi vergleichen",
    customizeTitle: "Seite individuell gestalten",
    faqTitle: "Häufige Fragen vor dem Download",
    guidesTitle: "Anleitungen",
    allGuides: "Alle Anleitungen",
    helpTitle: "Hilfe zur Seitengestaltung?",
    readEditorGuide: "Editor-Anleitung lesen",
    comparePlans: "Studio öffnen",
  },
};

const RU: Dictionary = {
  ...EN,
  nav: {
    home: "Главная",
    guides: "Статьи",
    howToUse: "Как пользоваться",
    createFont: "Создать шрифт",
    contact: "Контакты",
    ourUsers: "Сценарии",
    pricing: "Тарифы",
    about: "О сервисе",
    privacy: "Конфиденциальность",
    terms: "Условия",
    signIn: "Войти",
    account: "Аккаунт",
    menu: "Меню",
  },
  hero: {
    ...EN.hero,
    title: "Превратите печатный текст в рукописные страницы",
    subtitle:
      "Вставьте заметки, формулы и таблицы, выберите почерк и бумагу и скачайте листы для печати или фото тетради.",
    quickGuideTitle: "Краткое руководство",
    quickSteps: [
      "Введите или вставьте текст в редактор",
      "Настройте почерк, бумагу и поля",
      "Скачайте PNG, JPG, ZIP или PDF",
    ],
  },
  studio: {
    ...EN.studio,
    documents: "Документы",
    savedBrowser: "Сохранено в браузере",
    shortcuts: "Горячие клавиши",
    downloadPages: "Скачать страницы",
    paste: "Вставить",
    tryExample: "Открыть пример",
    importFile: "Импорт файла",
    noTextYet: "Пока нет текста",
    pagesUpToDate: "Страницы обновлены",
    yourPages: "Ваши страницы",
    resetSettings: "Сбросить настройки",
    textTab: "Текст",
    pagesTab: "Страницы",
  },
};

const ES: Dictionary = {
  ...EN,
  nav: {
    home: "Inicio",
    guides: "Guías",
    howToUse: "Cómo usar",
    createFont: "Crear fuente",
    contact: "Contacto",
    ourUsers: "Usos",
    pricing: "Precios",
    about: "Acerca de",
    privacy: "Privacidad",
    terms: "Términos",
    signIn: "Iniciar sesión",
    account: "Cuenta",
    menu: "Menú",
  },
  hero: {
    ...EN.hero,
    title: "Convierte texto escrito en páginas manuscritas",
    subtitle:
      "Escribe o pega apuntes, fórmulas y tablas, elige papel y estilo de letra, y descarga hojas listas para imprimir o fotos de cuaderno.",
    quickGuideTitle: "Guía rápida",
    quickSteps: [
      "Escribe o pega texto en el editor",
      "Ajusta la letra, el papel y los márgenes",
      "Descarga en PNG, JPG, ZIP o PDF",
    ],
  },
  studio: {
    ...EN.studio,
    documents: "Documentos",
    savedBrowser: "Guardado en este navegador",
    shortcuts: "Atajos de teclado",
    downloadPages: "Descargar páginas",
    paste: "Pegar",
    tryExample: "Probar ejemplo",
    importFile: "Importar archivo",
    noTextYet: "Sin texto todavía",
    pagesUpToDate: "Páginas actualizadas",
    yourPages: "Tus páginas",
    resetSettings: "Restablecer ajustes",
    textTab: "Texto",
    pagesTab: "Páginas",
  },
};

const FR: Dictionary = {
  ...EN,
  nav: {
    home: "Accueil",
    guides: "Guides",
    howToUse: "Mode d'emploi",
    createFont: "Créer une police",
    contact: "Contact",
    ourUsers: "Usages",
    pricing: "Tarifs",
    about: "À propos",
    privacy: "Confidentialité",
    terms: "Conditions",
    signIn: "Connexion",
    account: "Compte",
    menu: "Menu",
  },
  hero: {
    ...EN.hero,
    title: "Transformez un texte tapé en pages manuscrites",
    subtitle:
      "Saisissez ou collez vos notes, formules et tableaux, choisissez le papier et l'écriture, puis exportez en page imprimable ou photo de cahier.",
    quickGuideTitle: "Guide rapide",
    quickSteps: [
      "Tapez ou collez votre texte dans l'éditeur",
      "Réglez l'écriture, le papier et les marges",
      "Téléchargez en PNG, JPG, ZIP ou PDF",
    ],
  },
  studio: {
    ...EN.studio,
    documents: "Documents",
    savedBrowser: "Enregistré dans ce navigateur",
    shortcuts: "Raccourcis clavier",
    downloadPages: "Télécharger les pages",
    paste: "Coller",
    tryExample: "Essayer un exemple",
    importFile: "Importer un fichier",
    noTextYet: "Aucun texte pour le moment",
    pagesUpToDate: "Pages à jour",
    yourPages: "Vos pages",
    resetSettings: "Réinitialiser les réglages",
    textTab: "Texte",
    pagesTab: "Pages",
  },
};

const DICTIONARIES: Record<Locale, Dictionary> = { en: EN, de: DE, ru: RU, es: ES, fr: FR };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? EN;
}
