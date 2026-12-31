// The icon on the browser's own tab follows the side strip: body[data-strip] on the media page, body[data-page] elsewhere.
// index.html starts with the @1030kbt one, which stays wherever a browser won't change it.
export function followTabIcon() {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) return
  const update = () => {
    const { page, strip } = document.body.dataset
    const href = `/icons/${strip ?? (page === 'media' ? 'esss' : page)}.png`
    if (link.getAttribute('href') !== href) link.setAttribute('href', href)
  }
  update()
  new MutationObserver(update).observe(document.body, { attributeFilter: ['data-page', 'data-strip'] })
}
