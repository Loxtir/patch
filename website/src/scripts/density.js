// The "Stitch density" panel on previews. ?density=75 opens the page with that setting.
import { $, density, weave } from "./cloth.js"

const panel = $("#density")
if (panel) {
  const q = s => panel.querySelector(s), range = q("input"), head = q(".head"), body = q("#density-body")
  const name = d => d === 50 ? "Default" : d === 100 ? "Solid" : d === 0 ? "Sparse" : d > 50 ? "Denser" : "Sparser"
  const set = d => {
    const { shade, width, fill } = weave(d)
    density(d); range.value = d; range.style.setProperty("--at", d / 100); range.setAttribute("aria-valuetext", `${d}%, ${name(d)}`)
    q("[data-value]").textContent = d + "%"; q("[data-name]").textContent = name(d)
    q("[data-look]").textContent = `shade ${shade.toFixed(2)} width ${width.toFixed(2)} fill ${fill.toFixed(2)}`
  }
  // Browsers limit how often the address may change, so it waits until the slider rests
  let rest; const keep = () => { clearTimeout(rest); rest = setTimeout(() => { const u = new URL(location.href); if (range.value === "50") u.searchParams.delete("density"); else u.searchParams.set("density", range.value); history.replaceState(history.state, "", u) }, 200) }
  const open = v => { head.setAttribute("aria-expanded", v); body.hidden = !v }

  range.addEventListener("input", () => { set(range.valueAsNumber); keep() })
  for (const b of panel.querySelectorAll("[data-to]")) b.addEventListener("click", () => { set(+b.dataset.to); keep() })
  head.addEventListener("click", () => open(body.hidden))
  // A press here must not reach the cloth, which sews where it is dragged on
  panel.addEventListener("pointerdown", e => e.stopPropagation())

  const raw = new URLSearchParams(location.search).get("density")?.trim() ?? ""
  const asked = /^\d+(?:\.\d+)?$/.test(raw) ? Math.round(Number(raw)) : NaN
  set(Number.isNaN(asked) ? 50 : Math.min(100, Math.max(0, asked)))
  open(!matchMedia("(max-width:760px)").matches)
}
