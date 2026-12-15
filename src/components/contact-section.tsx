import { Mail } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { profile } from '@/lib/portfolio-data'
import { SectionHeading } from './section-heading'
import { GithubIcon, LinkedinIcon, WhatsappIcon } from './brand-icons'

export function ContactSection() {
  const { t, ui } = useLanguage()

  const channels = [
    profile.email ? { icon: Mail, label: profile.email, href: `mailto:${profile.email}` } : null,
    profile.github ? { icon: GithubIcon, label: 'GitHub', href: profile.github } : null,
    profile.linkedin ? { icon: LinkedinIcon, label: 'LinkedIn', href: profile.linkedin } : null,
    profile.whatsappUrl ? { icon: WhatsappIcon, label: 'WhatsApp', href: profile.whatsappUrl } : null,
  ].filter((c): c is NonNullable<typeof c> => c !== null)

  return (
    <section id="contact" className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading path="~/contact" command="ls channels/" title={t(ui.sections.contact)} />

      <div className="flex flex-col gap-5">
        <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{t(ui.contact.intro)}</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                target={c.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md border border-border bg-card/40 px-4 py-3 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <c.icon className="h-4 w-4 text-primary" />
                {c.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
