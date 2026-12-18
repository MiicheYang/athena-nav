
  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  // looping clips play only while on screen
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting || v.closest("[hidden]")) v.pause()
    else if (!reduce) v.play().catch(() => {})
  }), { threshold: .35 });
  document.querySelectorAll('video[data-auto]').forEach(v => { if (reduce) v.controls = true; vo.observe(v); });
const links = [...document.querySelectorAll('.bar nav a')]
function highlightSection() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const active = atEnd ? links.at(-1) : links.filter(a =>
    document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .32
  ).pop()
  for (const link of links) {
    link.classList.toggle('on',link === active)
    if (link === active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
}
addEventListener('scroll', highlightSection, {passive:true})
addEventListener('resize', highlightSection)
highlightSection()
const choices = [...document.querySelectorAll('.choices button')]
const episodes = [...document.querySelectorAll('.viewer article')]
choices.forEach((button,i) => {
  button.onclick = () => {
    choices.forEach((other,j) => {
      other.setAttribute('aria-pressed',String(i === j))
      episodes[j].hidden = j !== i
      if (j !== i) episodes[j].querySelector('video').pause()
    })
    const video = episodes[i].querySelector('video')
    video.currentTime = 0
    video.play().catch(() => {})
  }
})
const copy = document.querySelector('#copy')
copy.onclick = async () => {
  const bib = document.querySelector('#bibtext')
  try {
    await navigator.clipboard.writeText(bib.textContent)
    copy.textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(bib)
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent = document.execCommand('copy') ? 'Copied' : 'Text selected'
  }
  setTimeout(() => copy.textContent='Copy',2200)
}
const $ = selector => document.querySelector(selector)
const menu = $('.menu')
const nav = $('nav')
function toggleMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})

// The film cover is a single play target. Use native controls during playback.
const film = document.querySelector('#video video')
const startFilm = document.createElement('button')
startFilm.className = 'start-film'
startFilm.setAttribute('aria-label', 'Play the ATHENA project film, 53 seconds')
film.parentNode.append(startFilm)
film.controls = false
startFilm.onclick = async () => {
  film.controls = true
  startFilm.hidden = true
  try { await film.play(); film.focus({preventScroll:true}) }
  catch { startFilm.hidden = false; film.controls = false }
}
film.addEventListener('play', () => { startFilm.hidden = true; film.controls = true })
// Keep the credits visible when the browser would otherwise cover them with controls.
film.addEventListener('ended', () => {
  const focused = document.activeElement === film
  film.controls = false
  startFilm.classList.add('replay')
  startFilm.setAttribute('aria-label', 'Replay the ATHENA project film, 53 seconds')
  startFilm.hidden = false
  if (focused) startFilm.focus({preventScroll:true})
})
