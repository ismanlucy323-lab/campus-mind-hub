const configPromise = fetch("./data/config.json", { cache: "no-store" })
  .then((r) => r.json())
  .catch(() => ({
    siteName: "校园心理自助站",
    schoolName: "",
    brandTagline: "",
    emergencyNotice:
      "如果你正在经历强烈痛苦，或出现自伤/他伤想法，请立刻联系身边可信任的人，并拨打当地紧急电话或心理援助热线。此网站不提供诊断与治疗。",
    contacts: {},
    privacyNote: ""
  }))

function el(sel) {
  return document.querySelector(sel)
}

function els(sel) {
  return Array.from(document.querySelectorAll(sel))
}

function setText(sel, text) {
  const node = el(sel)
  if (node) node.textContent = text
}

function setHtml(sel, html) {
  const node = el(sel)
  if (node) node.innerHTML = html
}

function setActiveNav() {
  const path = location.pathname.split("/").pop() || "index.html"
  els("[data-nav]").forEach((a) => {
    const href = a.getAttribute("href") || ""
    const target = href.split("/").pop()
    const active = target === path
    if (active) a.setAttribute("aria-current", "page")
    else a.removeAttribute("aria-current")
  })
}

function formatDateTime(ts) {
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function initShell() {
  const cfg = await configPromise
  setText("[data-site-name]", cfg.siteName || "校园心理自助站")
  setText("[data-tagline]", cfg.brandTagline || "")
  setText("[data-school-name]", cfg.schoolName ? ` · ${cfg.schoolName}` : "")
  setText("[data-privacy-note]", cfg.privacyNote || "")
  setText("[data-emergency-notice]", cfg.emergencyNotice || "")
  setText("[data-year]", String(new Date().getFullYear()))
  const logoEl = el("[data-logo]")
  if (logoEl) {
    const logoPath = cfg.logoPath || ""
    if (logoPath) {
      logoEl.style.backgroundImage = `url("${logoPath}")`
      logoEl.style.backgroundSize = "cover"
      logoEl.style.backgroundPosition = "center"
    }
  }
  setActiveNav()
  return cfg
}

window.__hub = {
  configPromise,
  initShell,
  formatDateTime
}
