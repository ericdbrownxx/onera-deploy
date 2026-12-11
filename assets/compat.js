// Compatibility rules for the PC configurator (shared by configurateur.html and the test below)
(function (root) {
  const socketCpu = (n) => {
    if (/AM5/i.test(n)) return 'AM5'; if (/AM4/i.test(n)) return 'AM4';
    if (/ultra\s*\d/i.test(n)) return 'LGA1851';
    const r = n.match(/ryzen\s*\d\s*(\d)\d{3}/i); if (r) return +r[1] >= 7 ? 'AM5' : 'AM4';
    const i = n.match(/i\d[\s-]*(1[2-4])\d{3}/i); if (i) return 'LGA1700';
    return '';
  };
  const socketMb = (n) => {
    if (/\bAM5\b/i.test(n)) return 'AM5'; if (/\bAM4\b/i.test(n)) return 'AM4';
    if (/LGA\s*1851|\b(H810|B860|Z890)/i.test(n)) return 'LGA1851';
    if (/socket\s*1200|LGA\s*1200|\b(H510|B560|Z490|Z590)/i.test(n)) return 'LGA1200';
    if (/LGA\s*1700|\b(H610|B660|H670|Z690|B760|H770|Z790)/i.test(n)) return 'LGA1700';
    if (/\b(A620|B650|X670|B840|B850|X870)/i.test(n)) return 'AM5';
    if (/\b(A320|B350|B450|X470|A520|B550|X570)/i.test(n)) return 'AM4';
    return '';
  };
  const ddr = (n) => (/DDR5/i.test(n) ? 5 : /DDR4/i.test(n) ? 4 : 0);
  const mbDdr = (n, s) => ddr(n) || (s === 'AM5' || s === 'LGA1851' ? 5 : s === 'AM4' ? 4 : 0);
  const igpu = (n) => /intel/i.test(n) ? !/\d{5}K?F\b/i.test(n) : /\d{4}GT?\b/i.test(n) || (/ryzen\s*\d\s*[79]\d{3}/i.test(n) && !/\d{4}F\b/i.test(n));
  const cooler = (n) => /wraith|ventirad|avec ventilateur|bo[iî]te avec/i.test(n) && !/sans ventilateur/i.test(n);
  const gpuW = (n) => {
    const T = [[/5090/, 575], [/5080/, 360], [/5070\s*ti/i, 300], [/5070/, 250], [/5060\s*ti/i, 180], [/5060/, 145], [/5050/, 130], [/4090/, 450], [/4080/, 320], [/4070\s*ti/i, 285], [/4070/, 200], [/4060\s*ti/i, 165], [/4060/, 115], [/3070/, 220], [/3060/, 170], [/3050/, 130], [/9070\s*xt/i, 304], [/9070/, 220], [/9060/, 160], [/7900/, 315], [/7800/, 263], [/7700/, 245], [/7600/, 165], [/6600/, 132]];
    for (const [r, w] of T) if (r.test(n)) return w; return 200;
  };
  const cpuW = (n) => /i[79][\s-]*1[2-4]\d{3}K/i.test(n) ? 250 : /i5[\s-]*1[2-4]\d{3}K/i.test(n) ? 180 : /ryzen\s*9/i.test(n) ? 170 : /X3D/i.test(n) ? 120 : /ryzen\s*7/i.test(n) ? 105 : /ryzen\s*5/i.test(n) ? 88 : 105;
  const psuW = (n) => { const m = n.match(/(\d{3,4})\s?W\b/i) || n.match(/[-\s](\d{3,4})(?=[\s-]|$)/); const w = m ? +m[1] : 0; return w >= 300 && w <= 1800 ? w : 0; };
  const isCooler = (n) => /nautilus|AIO|watercool|ventirad|refroidisseur|cooler|liquid|AK\d{3}|peerless|assassin|frozen|tower/i.test(n) && !/pâte|pate|thermal paste|ventilateurs?\s*(pc|boitier)|pack|aspect\s*12/i.test(n);
  const isDesktopRam = (n) => !/so-?dimm|portable|laptop|notebook/i.test(n);
  root.COMPAT = { socketCpu, socketMb, ddr, mbDdr, igpu, cooler, gpuW, cpuW, psuW, isCooler, isDesktopRam };
})(typeof window !== 'undefined' ? window : globalThis);
