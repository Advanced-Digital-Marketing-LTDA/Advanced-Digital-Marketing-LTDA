import type { PortfolioProjectId } from '../../portfolio-routes'
import type { NextStep } from './next-steps'
import type { PictureId } from './pictures'

type Link = { href: string; label: string }
type Closing = { heading: string; text?: string }

/** A heading set on two lines; the lines read as one sentence. */
type Heading = [first: string, second: string]

export type PortfolioSection = {
  heading: string
  copy: string[]
  points: { lead: string; text: string }[]
  link?: Link
}

export type PortfolioProjectCopy = {
  title: string
  description: string
  heading: Heading
  summary: string
  visit?: Link
  glance: [label: string, value: string][]
  pictures: { id: PictureId; alt: string }[]
  sections: PortfolioSection[]
  closing: Closing
  next: NextStep
}

type Note = { name: string; text: string }
type ProjectNote = Note & { id: PortfolioProjectId; link: string }

export type PortfolioIndexCopy = {
  title: string
  description: string
  heading: Heading
  summary: string
  seeWebsites: string
  seeApps: string
  websites: { heading: string; items: ProjectNote[] }
  apps: { heading: string; items: ProjectNote[] }
  inDevelopment: { heading: string; items: Note[] }
  questions: { heading: string; items: Note[] }
  closing: Closing
}
