const STORAGE_KEY = "hub.assess.last"

const questions = [
  { id: "s1", domain: "压力", text: "最近一周，我常感觉事情压得我喘不过气。" },
  { id: "s2", domain: "压力", text: "我总在担心未来或即将发生的事，很难放松。" },
  { id: "s3", domain: "压力", text: "我会因为小事明显烦躁或易怒。" },
  { id: "s4", domain: "压力", text: "我觉得自己难以兼顾学习/工作与生活。" },
  { id: "sl1", domain: "睡眠", text: "我入睡困难或半夜醒来后很难再睡。" },
  { id: "sl2", domain: "睡眠", text: "我睡醒后仍感觉疲惫，恢复感不足。" },
  { id: "sl3", domain: "睡眠", text: "我最近作息不规律，常熬夜或白天补觉。" },
  { id: "m1", domain: "情绪能量", text: "我对原本感兴趣的事情提不起劲。" },
  { id: "m2", domain: "情绪能量", text: "我经常自责或觉得自己不够好。" },
  { id: "m3", domain: "情绪能量", text: "我觉得精力不足，很难开始或完成任务。" },
  { id: "so1", domain: "人际与耗竭", text: "我更想躲起来，不太愿意和别人交流。" },
  { id: "so2", domain: "人际与耗竭", text: "社交让我更累，甚至会有明显的回避感。" }
]

const scale = [
  { v: 0, label: "没有/很少" },
  { v: 1, label: "偶尔" },
  { v: 2, label: "经常" },
  { v: 3, label: "几乎每天" }
]

function el(sel) {
  return document.querySelector(sel)
}

function groupBy(arr, keyFn) {
  const map = new Map()
  arr.forEach((x) => {
    const k = keyFn(x)
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(x)
  })
  return map
}

function loadAnswers() {
  try {
    const raw = localStorage.getItem("hub.assess.answers")
    if (!raw) return {}
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

function saveAnswers(answers) {
  localStorage.setItem("hub.assess.answers", JSON.stringify(answers))
}

function compute(answers) {
  let total = 0
  let answered = 0
  const domainScores = {}
  const domainCounts = {}
  questions.forEach((q) => {
    const v = answers[q.id]
    if (typeof v === "number") {
      total += v
      answered += 1
      domainScores[q.domain] = (domainScores[q.domain] || 0) + v
      domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1
    }
  })

  const maxTotal = questions.length * 3
  const completion = answered / questions.length
  const percent = Math.round((total / maxTotal) * 100)

  const domains = Object.keys(domainScores).map((d) => ({
    domain: d,
    score: domainScores[d],
    max: domainCounts[d] * 3,
    percent: Math.round((domainScores[d] / (domainCounts[d] * 3)) * 100)
  }))

  let level = "green"
  if (total >= 21) level = "red"
  else if (total >= 11) level = "yellow"

  return { total, maxTotal, percent, completion, domains, level }
}

function levelPill(level) {
  if (level === "red") return { cls: "pill-danger", text: "红色：建议尽快求助与调整" }
  if (level === "yellow") return { cls: "pill-warn", text: "黄色：需要关注与干预" }
  return { cls: "pill-ok", text: "绿色：状态相对稳定" }
}

function buildPlan(level) {
  if (level === "red") {
    return [
      "优先保障安全：如果出现自伤/他伤想法或失控冲动，立即联系身边可信任的人，并使用求助资源页。",
      "把“必须解决所有问题”改成“先把今天过好”：选 1 个最小行动（吃一顿热饭/洗澡/出门走 10 分钟）。",
      "把情绪调节工具当作短时缓冲：先做 1 分钟呼吸节律或 5 分钟落地法。",
      "尽快联系专业支持：学校心理中心、辅导员或当地心理援助热线。"
    ]
  }
  if (level === "yellow") {
    return [
      "选 2 个可执行的调整点：固定入睡时间/减少咖啡因/每天 10 分钟散步/减少临睡前刷屏。",
      "给压力一个出口：尝试 ABC 记录 1 次，把“想法”写出来再评估是否合理。",
      "把任务切小：只写下一步（例如“打开文档—写 5 行—保存”）。",
      "如果持续 2 周以上影响学习生活，建议联系学校心理中心进一步评估与支持。"
    ]
  }
  return [
    "保持基本节律：睡眠、饮食、运动三件事里至少抓住一件持续一周。",
    "提前准备应对策略：考试/汇报前，使用 1 分钟呼吸节律作为稳定器。",
    "建立支持网络：与 1 位可信任的同学或家人保持定期聊天。",
    "把自助当“保养”：每周做 1 次 ABC 记录，复盘触发点与应对方法。"
  ]
}

function renderQuestions(root, answers) {
  root.innerHTML = ""
  const byDomain = groupBy(questions, (q) => q.domain)
  for (const [domain, qs] of byDomain.entries()) {
    const section = document.createElement("section")
    section.className = "section"
    section.innerHTML = `<h2>${domain}</h2>`
    qs.forEach((q) => {
      const wrap = document.createElement("div")
      wrap.className = "q"
      const selected = typeof answers[q.id] === "number" ? answers[q.id] : null
      const opts = scale
        .map((o) => {
          const checked = selected === o.v
          return `<button type="button" class="opt" role="radio" aria-checked="${checked}" data-q="${q.id}" data-v="${o.v}">
            <span class="kbd">${o.v}</span><span>${o.label}</span>
          </button>`
        })
        .join("")
      wrap.innerHTML = `<div class="q-title"><strong>${q.text}</strong><span>选择最符合你最近一周的情况</span></div>
        <div class="scale" role="radiogroup" aria-label="${q.text}">${opts}</div>`
      section.appendChild(wrap)
    })
    root.appendChild(section)
  }
}

function renderResult(cfg, r) {
  const pill = levelPill(r.level)
  el("#resultPill").className = `pill ${pill.cls}`
  el("#resultPill").textContent = pill.text

  el("#resultSummary").textContent = `完成度 ${Math.round(r.completion * 100)}% · 总分 ${r.total}/${r.maxTotal}（${r.percent}%）`

  const dHtml = r.domains
    .sort((a, b) => b.percent - a.percent)
    .map((d) => `<div class="item"><strong>${d.domain}</strong><small>${d.score}/${d.max}（${d.percent}%）</small></div>`)
    .join("")
  el("#domainList").innerHTML = dHtml || `<div class="item"><small>请先完成题目。</small></div>`

  const plan = buildPlan(r.level)
  el("#planList").innerHTML = plan.map((x) => `<div class="item">${x}</div>`).join("")

  el("#privacyLine").textContent = cfg.privacyNote || ""
}

function persistLastResult(r) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...r, ts: Date.now() }))
}

function loadLastResult() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function setLastResultLine(last) {
  const node = el("#lastResultLine")
  if (!node) return
  if (!last) {
    node.textContent = "暂无上次记录"
    return
  }
  node.textContent = `上次测评：${window.__hub.formatDateTime(last.ts)} · 总分 ${last.total}/${last.maxTotal}`
}

function fillDemo(answers) {
  const preset = {}
  questions.forEach((q, idx) => {
    const t = idx % 6
    if (t === 0) preset[q.id] = 0
    else if (t === 1) preset[q.id] = 1
    else if (t === 2) preset[q.id] = 2
    else if (t === 3) preset[q.id] = 2
    else if (t === 4) preset[q.id] = 3
    else preset[q.id] = 1
  })
  Object.assign(answers, preset)
  saveAnswers(answers)
}

function syncUISelections(root, answers) {
  root.querySelectorAll("[data-q][data-v]").forEach((btn) => {
    const qid = btn.getAttribute("data-q")
    const v = Number(btn.getAttribute("data-v"))
    const checked = answers[qid] === v
    btn.setAttribute("aria-checked", checked ? "true" : "false")
  })
}

async function main() {
  const cfg = await window.__hub.initShell()
  const root = el("#questionsRoot")
  const answers = loadAnswers()
  renderQuestions(root, answers)
  syncUISelections(root, answers)

  setLastResultLine(loadLastResult())

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-q][data-v]")
    if (!t) return
    const qid = t.getAttribute("data-q")
    const v = Number(t.getAttribute("data-v"))
    answers[qid] = v
    saveAnswers(answers)
    syncUISelections(root, answers)
  })

  el("#btnCompute").addEventListener("click", () => {
    const r = compute(answers)
    if (r.completion < 1) {
      alert("请先完成全部题目后再生成结果。")
      return
    }
    renderResult(cfg, r)
    persistLastResult(r)
    setLastResultLine(loadLastResult())
    el("#resultCard").scrollIntoView({ behavior: "smooth", block: "start" })
  })

  el("#btnReset").addEventListener("click", () => {
    if (!confirm("清除当前已选答案与结果记录？")) return
    localStorage.removeItem("hub.assess.answers")
    localStorage.removeItem(STORAGE_KEY)
    location.reload()
  })

  el("#btnDemo").addEventListener("click", () => {
    fillDemo(answers)
    syncUISelections(root, answers)
  })

  const last = loadLastResult()
  if (last) {
    renderResult(cfg, last)
  } else {
    const empty = compute({})
    renderResult(cfg, empty)
  }
}

main()
