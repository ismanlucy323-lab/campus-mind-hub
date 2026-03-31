const JOURNAL_KEY = "hub.journal.abc"

function el(sel) {
  return document.querySelector(sel)
}

function els(sel) {
  return Array.from(document.querySelectorAll(sel))
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n))
}

function loadJournal() {
  try {
    const raw = localStorage.getItem(JOURNAL_KEY)
    if (!raw) return []
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function saveJournal(entries) {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries))
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "application/json;charset=utf-8" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 600)
}

function initBreath() {
  const orb = el("#breathOrb")
  const phaseEl = el("#breathPhase")
  const leftEl = el("#breathLeft")
  const btnStart = el("#breathStart")
  const btnPause = el("#breathPause")
  const btnReset = el("#breathReset")

  const pattern = [
    { label: "吸气", sec: 4, scale: 1.12 },
    { label: "停留", sec: 4, scale: 1.12 },
    { label: "呼气", sec: 6, scale: 0.92 }
  ]

  let running = false
  let timer = null
  let idx = 0
  let left = pattern[0].sec

  function paint() {
    const p = pattern[idx]
    phaseEl.textContent = p.label
    leftEl.textContent = `${left}s`
    orb.style.transform = `scale(${p.scale})`
    orb.style.background = `linear-gradient(135deg, rgba(106,168,255,.85), rgba(119,242,196,.55))`
  }

  function step() {
    if (!running) return
    left -= 1
    if (left <= 0) {
      idx = (idx + 1) % pattern.length
      left = pattern[idx].sec
      paint()
      return
    }
    leftEl.textContent = `${left}s`
  }

  function start() {
    if (running) return
    running = true
    paint()
    timer = setInterval(step, 1000)
  }

  function pause() {
    running = false
    if (timer) clearInterval(timer)
    timer = null
  }

  function reset() {
    pause()
    idx = 0
    left = pattern[0].sec
    paint()
  }

  btnStart.addEventListener("click", start)
  btnPause.addEventListener("click", pause)
  btnReset.addEventListener("click", reset)
  reset()
}

function initGrounding() {
  const steps = [
    { k: "5", title: "看到 5 个东西", hint: "扫视周围，描述它们的颜色、形状或材质。" },
    { k: "4", title: "触碰 4 个东西", hint: "比如衣服、桌面、杯子，感受温度与触感。" },
    { k: "3", title: "听到 3 种声音", hint: "远处的风声、脚步声、空调声都算。" },
    { k: "2", title: "闻到 2 种气味", hint: "没有明显气味也没关系，慢慢深呼吸。" },
    { k: "1", title: "尝到 1 种味道", hint: "喝口水或含颗糖，注意味道变化。" }
  ]

  const titleEl = el("#groundTitle")
  const hintEl = el("#groundHint")
  const noteEl = el("#groundNote")
  const idxEl = el("#groundIdx")
  const btnPrev = el("#groundPrev")
  const btnNext = el("#groundNext")
  const btnTimer = el("#groundTimer")
  const timerLeftEl = el("#groundLeft")

  let idx = 0
  let running = false
  let timer = null
  let left = 60

  function paint() {
    const s = steps[idx]
    idxEl.textContent = `第 ${idx + 1}/${steps.length} 步`
    titleEl.textContent = s.title
    hintEl.textContent = s.hint
    btnPrev.disabled = idx === 0
    btnNext.disabled = idx === steps.length - 1
  }

  function stopTimer() {
    running = false
    if (timer) clearInterval(timer)
    timer = null
    timerLeftEl.textContent = ""
    btnTimer.textContent = "开始 60 秒计时"
  }

  function tick() {
    if (!running) return
    left -= 1
    if (left <= 0) {
      stopTimer()
      return
    }
    timerLeftEl.textContent = `${left}s`
  }

  btnPrev.addEventListener("click", () => {
    stopTimer()
    idx = clamp(idx - 1, 0, steps.length - 1)
    paint()
  })

  btnNext.addEventListener("click", () => {
    stopTimer()
    idx = clamp(idx + 1, 0, steps.length - 1)
    paint()
  })

  btnTimer.addEventListener("click", () => {
    if (running) {
      stopTimer()
      return
    }
    running = true
    left = 60
    timerLeftEl.textContent = `${left}s`
    btnTimer.textContent = "暂停计时"
    timer = setInterval(tick, 1000)
  })

  el("#groundSave").addEventListener("click", () => {
    const v = (noteEl.value || "").trim()
    if (!v) {
      alert("可以写一句你观察到的东西或身体感觉。")
      return
    }
    localStorage.setItem("hub.grounding.last", JSON.stringify({ v, ts: Date.now() }))
    alert("已保存到本机浏览器。")
  })

  try {
    const last = JSON.parse(localStorage.getItem("hub.grounding.last") || "null")
    if (last && last.v) noteEl.value = last.v
  } catch {}

  paint()
}

function renderJournal(entries) {
  const root = el("#journalList")
  if (!entries.length) {
    root.innerHTML = `<div class="item"><small>暂无记录。你可以从一次具体事件开始，例如“今天答辩前心跳很快”。</small></div>`
    return
  }
  root.innerHTML = entries
    .slice()
    .sort((a, b) => b.ts - a.ts)
    .map(
      (e) => `<div class="item">
        <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
          <strong>${e.title || "一次记录"}</strong>
          <small>${window.__hub.formatDateTime(e.ts)}</small>
        </div>
        <div class="split">
          <div><small>A 事件</small><div>${escapeHtml(e.a)}</div></div>
          <div><small>B 想法</small><div>${escapeHtml(e.b)}</div></div>
        </div>
        <div class="split">
          <div><small>C 情绪/身体/行为</small><div>${escapeHtml(e.c)}</div></div>
          <div><small>D 反证/更平衡的想法</small><div>${escapeHtml(e.d)}</div></div>
        </div>
        <div><small>E 新感受/下一步</small><div>${escapeHtml(e.e)}</div></div>
        <div class="actions">
          <button class="btn btn-outline" type="button" data-j-edit="${e.id}">带入编辑</button>
          <button class="btn btn-danger" type="button" data-j-del="${e.id}">删除</button>
        </div>
      </div>`
    )
    .join("")
}

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("\n", "<br/>")
}

function uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function initJournal() {
  const form = el("#journalForm")
  const title = el("#jTitle")
  const a = el("#jA")
  const b = el("#jB")
  const c = el("#jC")
  const d = el("#jD")
  const e = el("#jE")
  const btnSave = el("#jSave")
  const btnClear = el("#jClear")
  const btnExport = el("#jExport")

  let entries = loadJournal()
  let editingId = null
  renderJournal(entries)

  function readForm() {
    return {
      title: (title.value || "").trim(),
      a: (a.value || "").trim(),
      b: (b.value || "").trim(),
      c: (c.value || "").trim(),
      d: (d.value || "").trim(),
      e: (e.value || "").trim()
    }
  }

  function fillForm(v) {
    title.value = v.title || ""
    a.value = v.a || ""
    b.value = v.b || ""
    c.value = v.c || ""
    d.value = v.d || ""
    e.value = v.e || ""
  }

  function clearForm() {
    editingId = null
    fillForm({ title: "", a: "", b: "", c: "", d: "", e: "" })
    btnSave.textContent = "保存记录"
  }

  btnSave.addEventListener("click", () => {
    const v = readForm()
    if (!v.a || !v.b || !v.c) {
      alert("至少填写 A 事件、B 想法、C 情绪/身体/行为。")
      return
    }
    if (editingId) {
      entries = entries.map((x) => (x.id === editingId ? { ...x, ...v, ts: Date.now() } : x))
    } else {
      entries.push({ id: uuid(), ...v, ts: Date.now() })
    }
    saveJournal(entries)
    renderJournal(entries)
    clearForm()
    el("#abc").scrollIntoView({ behavior: "smooth", block: "start" })
  })

  btnClear.addEventListener("click", () => {
    clearForm()
  })

  btnExport.addEventListener("click", () => {
    const payload = { exportedAt: Date.now(), entries: loadJournal() }
    downloadText("abc-journal-export.json", JSON.stringify(payload, null, 2))
  })

  el("#journalList").addEventListener("click", (ev) => {
    const del = ev.target.closest("[data-j-del]")
    const edit = ev.target.closest("[data-j-edit]")
    if (del) {
      const id = del.getAttribute("data-j-del")
      if (!confirm("删除这条记录？")) return
      entries = entries.filter((x) => x.id !== id)
      saveJournal(entries)
      renderJournal(entries)
      if (editingId === id) clearForm()
      return
    }
    if (edit) {
      const id = edit.getAttribute("data-j-edit")
      const found = entries.find((x) => x.id === id)
      if (!found) return
      editingId = id
      fillForm(found)
      btnSave.textContent = "更新记录"
      form.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
  })

  clearForm()
}

async function main() {
  await window.__hub.initShell()
  initBreath()
  initGrounding()
  initJournal()

  const hash = location.hash
  if (hash) {
    const t = document.querySelector(hash)
    if (t) t.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

main()
