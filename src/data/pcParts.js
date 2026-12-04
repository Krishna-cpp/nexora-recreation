// PC Builder data (SPEC §6). Fictional brands; processors are the ones seen in the reference.
// Attributes used by the compatibility rules: socket, form (ATX/mATX), watts (draw), supports (cooler W), capacity (PSU W).

export const slots = [
  { key: 'cpu', name: 'Processor' },
  { key: 'motherboard', name: 'Motherboard' },
  { key: 'memory', name: 'Memory' },
  { key: 'gpu', name: 'Graphics card' },
  { key: 'cooler', name: 'Cooler' },
  { key: 'psu', name: 'Power supply' },
  { key: 'case', name: 'Case' },
  { key: 'storage', name: 'Storage' },
]

export const parts = {
  cpu: [
    { id: 'vertex-v5-8600', brand: 'VERTEX', name: 'Vertex V5 8600', chips: ['6 cores', 'Socket V7', '65 W'], price: 18900, stock: 60, socket: 'V7', watts: 65 },
    { id: 'vertex-v9-9900x', brand: 'VERTEX', name: 'Vertex V9 9900X', chips: ['12 cores', 'Socket V7', '140 W', 'Unlocked'], price: 44900, stock: 60, socket: 'V7', watts: 140 },
    { id: 'corex-c5-14500', brand: 'COREX', name: 'Corex C5 14500', chips: ['14 cores', 'Socket C17', '80 W'], price: 21900, stock: 60, socket: 'C17', watts: 80 },
    { id: 'corex-c9-14900k', brand: 'COREX', name: 'Corex C9 14900K', chips: ['24 cores', 'Socket C17', '180 W', 'Unlocked'], price: 52900, stock: 59, socket: 'C17', watts: 180 },
  ],
  motherboard: [
    { id: 'axion-v7-pro', brand: 'AXION', name: 'Axion V7 Pro', chips: ['Socket V7', 'ATX', 'Wi-Fi 7'], price: 18900, stock: 34, socket: 'V7', form: 'ATX', watts: 25 },
    { id: 'axion-v7-mini', brand: 'AXION', name: 'Axion V7 Mini', chips: ['Socket V7', 'mATX', 'Wi-Fi 6E'], price: 12900, stock: 41, socket: 'V7', form: 'mATX', watts: 20 },
    { id: 'strata-c17-edge', brand: 'STRATA', name: 'Strata C17 Edge', chips: ['Socket C17', 'ATX', 'Thunderbolt 4'], price: 21900, stock: 27, socket: 'C17', form: 'ATX', watts: 25 },
    { id: 'strata-c17-core', brand: 'STRATA', name: 'Strata C17 Core', chips: ['Socket C17', 'mATX', '2.5G LAN'], price: 13900, stock: 38, socket: 'C17', form: 'mATX', watts: 20 },
  ],
  memory: [
    { id: 'lumen-16', brand: 'LUMEN', name: 'Lumen DDR5 16GB', chips: ['2 × 8GB', '6000 MT/s', 'CL36'], price: 5900, stock: 80, watts: 6, sticks: 2 },
    { id: 'lumen-32', brand: 'LUMEN', name: 'Lumen DDR5 32GB', chips: ['2 × 16GB', '6000 MT/s', 'CL30'], price: 10900, stock: 72, watts: 8, sticks: 2 },
    { id: 'kestrel-32-rgb', brand: 'KESTREL', name: 'Kestrel RGB 32GB', chips: ['2 × 16GB', '6400 MT/s', 'RGB'], price: 12900, stock: 45, watts: 10, sticks: 2 },
    { id: 'kestrel-64', brand: 'KESTREL', name: 'Kestrel DDR5 64GB', chips: ['4 × 16GB', '6000 MT/s', 'CL32'], price: 21900, stock: 22, watts: 16, sticks: 4 },
  ],
  gpu: [
    { id: 'halo-h60', brand: 'HALO', name: 'Halo H60', chips: ['8GB GDDR6', '1080p ultra', '160 W'], price: 29900, stock: 30, watts: 160 },
    { id: 'halo-h70-super', brand: 'HALO', name: 'Halo H70 Super', chips: ['12GB GDDR6X', '1440p high-refresh', '220 W'], price: 54900, stock: 24, watts: 220 },
    { id: 'pyra-p80', brand: 'PYRA', name: 'Pyra P80', chips: ['16GB GDDR7', '4K', '300 W'], price: 89900, stock: 12, watts: 300 },
    { id: 'pyra-p90', brand: 'PYRA', name: 'Pyra P90', chips: ['24GB GDDR7', '4K / AI', '450 W'], price: 159900, stock: 6, watts: 450 },
  ],
  cooler: [
    { id: 'frost-120', brand: 'FROST', name: 'Frost 120 Air', chips: ['Single tower', '120 mm', 'Up to 95 W'], price: 2900, stock: 90, watts: 3, supports: 95, kind: 'air' },
    { id: 'frost-240-tower', brand: 'FROST', name: 'Frost Dual Tower', chips: ['Dual tower', '2 × 140 mm', 'Up to 150 W'], price: 4900, stock: 64, watts: 5, supports: 150, kind: 'air' },
    { id: 'tidal-240', brand: 'TIDAL', name: 'Tidal 240 AIO', chips: ['Liquid', '240 mm', 'Up to 200 W'], price: 9900, stock: 40, watts: 8, supports: 200, kind: 'aio' },
    { id: 'tidal-360', brand: 'TIDAL', name: 'Tidal 360 AIO', chips: ['Liquid', '360 mm', 'Up to 280 W'], price: 14900, stock: 28, watts: 10, supports: 280, kind: 'aio' },
  ],
  psu: [
    { id: 'volt-550', brand: 'VOLT', name: 'Volt 550', chips: ['550 W', '80+ Bronze', 'Non-modular'], price: 4900, stock: 55, capacity: 550 },
    { id: 'volt-750', brand: 'VOLT', name: 'Volt 750', chips: ['750 W', '80+ Gold', 'Fully modular'], price: 8900, stock: 48, capacity: 750 },
    { id: 'ampere-850', brand: 'AMPERE', name: 'Ampere 850', chips: ['850 W', '80+ Gold', 'ATX 3.1'], price: 11900, stock: 36, capacity: 850 },
    { id: 'ampere-1000', brand: 'AMPERE', name: 'Ampere 1000', chips: ['1000 W', '80+ Platinum', 'ATX 3.1'], price: 18900, stock: 18, capacity: 1000 },
  ],
  case: [
    { id: 'monolith-atx', brand: 'MONOLITH', name: 'Monolith ATX', chips: ['ATX mid-tower', 'Tempered glass', '3 fans'], price: 7900, stock: 33, form: 'ATX' },
    { id: 'monolith-air', brand: 'MONOLITH', name: 'Monolith Air', chips: ['ATX mid-tower', 'Mesh front', '4 fans'], price: 9900, stock: 21, form: 'ATX' },
    { id: 'cubix-m', brand: 'CUBIX', name: 'Cubix M', chips: ['mATX', 'Compact', '2 fans'], price: 5900, stock: 44, form: 'mATX' },
    { id: 'cubix-glass', brand: 'CUBIX', name: 'Cubix Glass', chips: ['mATX', 'Dual glass', '3 fans'], price: 6900, stock: 26, form: 'mATX' },
  ],
  storage: [
    { id: 'rapid-1tb', brand: 'RAPID', name: 'Rapid NVMe 1TB', chips: ['1TB', 'PCIe 4.0', '7,000 MB/s'], price: 6900, stock: 120, watts: 6 },
    { id: 'rapid-2tb', brand: 'RAPID', name: 'Rapid NVMe 2TB', chips: ['2TB', 'PCIe 4.0', '7,300 MB/s'], price: 11900, stock: 96, watts: 7 },
    { id: 'rapid-2tb-g5', brand: 'RAPID', name: 'Rapid Gen5 2TB', chips: ['2TB', 'PCIe 5.0', '12,000 MB/s'], price: 17900, stock: 30, watts: 9 },
    { id: 'rapid-4tb', brand: 'RAPID', name: 'Rapid NVMe 4TB', chips: ['4TB', 'PCIe 4.0', '7,000 MB/s'], price: 22900, stock: 25, watts: 8 },
  ],
}

export const ASSEMBLY_FEE = 1999 // assembly, cable management & 24h burn-in test (added once any part is chosen)

export const getPart = (slotKey, id) => parts[slotKey]?.find((p) => p.id === id)

/** Resolve the persisted build ({ slotKey: id }) into part objects. */
export const resolveBuild = (build) =>
  Object.fromEntries(slots.map((s) => [s.key, build[s.key] ? getPart(s.key, build[s.key]) : null]))

/** Estimated draw of everything except the PSU. */
export const powerUse = (chosen) =>
  Object.entries(chosen).reduce((w, [k, p]) => (p && k !== 'psu' ? w + (p.watts || 0) : w), 0)

export const recommendedPsu = (chosen) => Math.ceil((powerUse(chosen) * 1.2) / 10) * 10

/**
 * Compatibility for a candidate part in a slot given the current build.
 * Returns { ok: boolean, warn?: string, reason?: string } — `ok: false` greys the card out.
 */
export function checkPart(slotKey, part, chosen) {
  const { cpu, motherboard, case: pcCase } = chosen
  if (slotKey === 'cpu' && motherboard && motherboard.socket !== part.socket) return { ok: false, reason: `Incompatible socket (board is ${motherboard.socket})` }
  if (slotKey === 'motherboard') {
    if (cpu && cpu.socket !== part.socket) return { ok: false, reason: 'Incompatible socket' }
    if (pcCase && pcCase.form === 'mATX' && part.form === 'ATX') return { ok: false, reason: "ATX board won't fit an mATX case" }
  }
  if (slotKey === 'cooler' && cpu && cpu.watts > part.supports) return { ok: false, reason: `Can't cool a ${cpu.watts} W processor` }
  if (slotKey === 'case' && motherboard && motherboard.form === 'ATX' && part.form === 'mATX') return { ok: false, reason: "ATX board won't fit" }
  if (slotKey === 'psu') {
    const need = recommendedPsu(chosen)
    if (need > 0 && part.capacity < need) return { ok: true, warn: `Below the recommended ${need} W` }
  }
  return { ok: true }
}
