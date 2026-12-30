// [data-install] holds tabs (data-os), a place for the command ([data-cmd]) and for the size ([data-size]).
// Sizes are the biggest download behind each tab, rounded up. v0.1.37: macOS 2.6 and 2.8 MB, Linux 5.4 MB, Windows 2.7 MB.
export const WAYS = {
  unix: { cmd: "curl -fsSL https://patch.smr.gg/install.sh | sh", size: "less than 6 MB" },
  win: { cmd: "irm https://patch.smr.gg/install.ps1 | iex", size: "less than 3 MB" },
}
export const here = /win/i.test(navigator.userAgentData?.platform ?? navigator.platform) ? "win" : "unix"
for (const box of document.querySelectorAll("[data-install]")) {
  const ways = {
    unix: { cmd: box.dataset.unix || WAYS.unix.cmd, size: WAYS.unix.size },
    win: { cmd: box.dataset.win || WAYS.win.cmd, size: WAYS.win.size },
  }
  const tabs = [...box.querySelectorAll("[data-os]")]
  const show = os => {
    for (const t of tabs) { const on = t.dataset.os === os; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1 }
    box.querySelector("[data-cmd]").textContent = ways[os].cmd
    box.querySelector("[data-copy]").dataset.copy = ways[os].cmd
    const size = box.querySelector("[data-size]"); if (size) size.textContent = ways[os].size
    box.dataset.on = os
  }
  for (const t of tabs) {
    t.addEventListener("click", () => show(t.dataset.os))
    t.addEventListener("keydown", e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const n = tabs[(tabs.indexOf(t) + 1) % tabs.length]; show(n.dataset.os); n.focus() } })
  }
  show(here)
}
for (const b of document.querySelectorAll("[data-copy]")) {
  const label = b.querySelector("[data-label]") ?? b, was = label.textContent
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy) } catch {
      const t = Object.assign(document.createElement("textarea"), { value: b.dataset.copy }); document.body.append(t); t.select(); document.execCommand("copy"); t.remove()
    }
    label.textContent = "Copied"; b.dataset.done = ""; b.dispatchEvent(new CustomEvent("copied", { bubbles: true }))
    clearTimeout(b.t); b.t = setTimeout(() => { label.textContent = was; delete b.dataset.done }, 1600)
  })
}
