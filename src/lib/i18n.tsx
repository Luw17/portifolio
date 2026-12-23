import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Lang, Bilingual } from './portfolio-data'

const ui = {
  nav: {
    about: { pt: 'sobre', en: 'about' },
    stack: { pt: 'stack', en: 'stack' },
    experience: { pt: 'experiência', en: 'experience' },
    projects: { pt: 'projetos', en: 'projects' },
    contact: { pt: 'contato', en: 'contact' },
  },
  hero: {
    greeting: { pt: 'olá, eu sou', en: 'hi, i am' },
    available: { pt: 'disponível para projetos', en: 'available for work' },
    cta: { pt: 'entre em contato', en: 'get in touch' },
    ctaSecondary: { pt: 'ver projetos', en: 'view projects' },
  },
  sections: {
    about: { pt: 'sobre mim', en: 'about me' },
    stack: { pt: 'stack & habilidades', en: 'stack & skills' },
    experience: { pt: 'experiência', en: 'experience' },
    projects: { pt: 'projetos', en: 'projects' },
    contact: { pt: 'contato', en: 'contact' },
  },
  projects: {
    filters: {
      featured: { pt: 'destaques', en: 'featured' },
      systems: { pt: 'sistemas', en: 'systems' },
      wordpress: { pt: 'wordpress', en: 'wordpress' },
      other: { pt: 'outros', en: 'other' },
      all: { pt: 'todos', en: 'all' },
    },
  },
  contact: {
    intro: {
      pt: 'Quer conversar sobre um projeto? Envie uma mensagem pelo formulário ou fale comigo pelos canais diretos.',
      en: 'Want to talk about a project? Send a message using the form or reach me through the direct channels.',
    },
    channelsTitle: {
      pt: 'canais diretos',
      en: 'direct channels',
    },
    form: {
      nameLabel: { pt: 'nome', en: 'name' },
      namePlaceholder: { pt: 'Seu nome', en: 'Your name' },
      emailLabel: { pt: 'e-mail', en: 'email' },
      emailPlaceholder: { pt: 'voce@exemplo.com', en: 'you@example.com' },
      subjectLabel: { pt: 'assunto', en: 'subject' },
      subjectOptional: { pt: 'opcional', en: 'optional' },
      subjectPlaceholder: {
        pt: 'Projeto, integração, freela...',
        en: 'Project, integration, freelance...',
      },
      messageLabel: { pt: 'mensagem', en: 'message' },
      messagePlaceholder: {
        pt: 'Conte um pouco sobre o que você precisa...',
        en: 'Tell me a bit about what you need...',
      },
      submit: { pt: 'enviar mensagem', en: 'send message' },
      submitting: { pt: 'enviando...', en: 'sending...' },
      sendAnother: { pt: 'enviar outra mensagem', en: 'send another message' },
      successTitle: { pt: 'Mensagem enviada!', en: 'Message sent!' },
      successBody: {
        pt: 'Recebi seu contato e retorno em breve.',
        en: 'I received your message and will get back to you soon.',
      },
      errors: {
        nameRequired: { pt: 'Informe seu nome.', en: 'Please enter your name.' },
        emailInvalid: { pt: 'Informe um e-mail válido.', en: 'Please enter a valid email.' },
        messageRequired: { pt: 'Escreva uma mensagem.', en: 'Please write a message.' },
        rateLimit: {
          pt: 'Muitas tentativas em sequência. Aguarde um minuto e tente novamente.',
          en: 'Too many requests in a row. Please wait a minute and try again.',
        },
        forbidden: {
          pt: 'Envio bloqueado para esta origem.',
          en: 'Submission blocked for this origin.',
        },
        generic: {
          pt: 'Não foi possível enviar sua mensagem. Tente novamente ou use um dos canais diretos.',
          en: 'Could not send your message. Please try again or use one of the direct channels.',
        },
      },
    },
  },
  footer: {
    built: { pt: 'construído com', en: 'built with' },
  },
} as const

type UiDict = typeof ui

type LangContextType = {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  t: (b: Bilingual | { pt: string; en: string }) => string
  ui: UiDict
}

const LangContext = createContext<LangContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('pt')
  const toggle = () => setLang((l) => (l === 'pt' ? 'en' : 'pt'))
  const t = (b: { pt: string; en: string }) => b[lang]
  return (
    <LangContext.Provider value={{ lang, setLang, toggle, t, ui }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
