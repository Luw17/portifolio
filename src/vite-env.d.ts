/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTACT_EMAIL?: string
  readonly VITE_CONTACT_GITHUB?: string
  readonly VITE_CONTACT_LINKEDIN?: string
  readonly VITE_CONTACT_WHATSAPP?: string
  readonly VITE_CONTACT_WHATSAPP_MESSAGE?: string
  readonly VITE_LEADS_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
