import { linkOf } from '@/utils/description-links'
import type { LinkPart } from './types'

/**
 * A description's HTML, read as the browser reads it, without running or loading anything: none
 * where there's no browser to read it, as when the page is drawn on the server.
 * @param html - A description, as the server kept it.
 * @returns Its body.
 */
export function readDescription(html: string): HTMLElement | undefined {
  if (typeof DOMParser === 'undefined') return undefined
  return new DOMParser().parseFromString(html, 'text/html').body
}

/** The links the page acts on in a description, as they're found there, each with its words. */
export function linksIn(body: HTMLElement): Pick<LinkPart, 'link' | 'label'>[] {
  return [...body.querySelectorAll('span')].flatMap(span => {
    const link = linkOf(attributesOf(span))
    return link ? [{ link, label: span.textContent ?? '' }] : []
  })
}

/** An element's attributes, by name. */
export function attributesOf(element: Element): Record<string, string> {
  return Object.fromEntries(
    [...element.attributes].map(({ name, value }) => [name, value]),
  )
}
