/* Bin It For Six — waste items, bins and artwork (shared by page + game) */
window.BIFS = window.BIFS || {};
(function (B) {
  'use strict';

  const svg = (body, vb) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '0 0 100 100'}">${body}</svg>`;

  /* Bin categories follow India's 3-way source segregation (SWM Rules 2016).
     Blue = Dry and Green = Wet use the brand colours; red is used only to flag Hazardous. */
  B.BINS = {
    dry: { key: 'dry', label: 'DRY', name: 'Dry Waste', color: '#005DFF', dark: '#0047C7', light: '#C8D8FF',
      blurb: 'Paper, plastic, metal, glass and cartons. Keep them clean and dry so they can be recycled.' },
    wet: { key: 'wet', label: 'WET', name: 'Wet Waste', color: '#1DC797', dark: '#12A27A', light: '#CFF5E8',
      blurb: 'Kitchen and garden waste that rots: peels, leftovers, tea leaves and flowers. It becomes compost.' },
    haz: { key: 'haz', label: 'HAZARDOUS', name: 'Hazardous', color: '#FF5A5F', dark: '#D9404A', light: '#FFDCDD',
      blurb: 'Batteries, bulbs, medicines, paints and chemicals. Keep them apart so they never leak or harm.' }
  };
  B.BIN_KEYS = ['dry', 'wet', 'haz'];

  /* ---------- Item artwork (100 x 100) ---------- */
  const ART = {
    pet: `<rect x="41" y="4" width="18" height="9" rx="2.5" fill="#005DFF"/><rect x="43" y="13" width="14" height="5" fill="#9DBBF5"/><path d="M42 18h16c0 6 12 9 12 21v48a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V39c0-12 12-15 12-21z" fill="#E3EEFF" stroke="#7FA6F0" stroke-width="2.5"/><rect x="30" y="50" width="40" height="20" fill="#1DC797"/><rect x="30" y="56" width="40" height="3" fill="#fff" opacity=".6"/><path d="M37 30c-3 3-5 8-5 14M36 76v10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
    can: `<path d="M29 16v66c0 4 9.4 7 21 7s21-3 21-7V16z" fill="#E4E8EF"/><path d="M29 32c0 4 9.4 7 21 7s21-3 21-7v30c0 4-9.4 7-21 7s-21-3-21-7z" fill="#FF5A5F"/><path d="M42 46l8 9 8-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="50" cy="16" rx="21" ry="6" fill="#C3CAD6"/><ellipse cx="50" cy="16" rx="16" ry="4" fill="#9AA3B4"/><rect x="45" y="11" width="10" height="5" rx="2.5" fill="#E4E8EF" stroke="#7D8698" stroke-width="1.2"/><path d="M35 24v54" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round"/>`,
    news: `<path d="M74 32h12v48a8 8 0 0 1-8 8h-4z" fill="#E2DDD0" stroke="#C9C2B2" stroke-width="2"/><path d="M14 20h60v62a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#F7F4EC" stroke="#C9C2B2" stroke-width="2"/><rect x="21" y="27" width="46" height="9" rx="1.5" fill="#1A1A1A"/><rect x="21" y="41" width="20" height="17" rx="1.5" fill="#C8D8FF"/><path d="M45 43h22M45 49h22M45 55h22M21 64h46M21 70h46M21 76h32" stroke="#9A9486" stroke-width="2.6" stroke-linecap="round"/>`,
    box: `<path d="M50 14 86 30 50 46 14 30z" fill="#E6B47B"/><path d="M14 30v42l36 16V46z" fill="#CC9152"/><path d="M86 30v42L50 88V46z" fill="#B57A3D"/><path d="M32 22l36 16v12" stroke="#F6DDB1" stroke-width="6" fill="none"/><path d="M20 56l10 4.5M20 63l10 4.5" stroke="#8A5A28" stroke-width="2.2" stroke-linecap="round"/>`,
    glass: `<rect x="44" y="4" width="12" height="7" rx="2" fill="#C9A227"/><path d="M45 11h10v18c0 5 11 8 11 20v38a7 7 0 0 1-7 7H41a7 7 0 0 1-7-7V49c0-12 11-15 11-20z" fill="#2E9E5B" stroke="#1F7542" stroke-width="2"/><rect x="34" y="54" width="32" height="20" fill="#F4F1EA"/><rect x="38" y="60" width="24" height="3" rx="1.5" fill="#2E9E5B" opacity=".6"/><path d="M40 38v40" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>`,
    tetra: `<path d="M30 30 40 12h20l10 18z" fill="#EEF2FA" stroke="#B7C3DB" stroke-width="2"/><rect x="38" y="7" width="24" height="6" rx="1.5" fill="#B7C3DB"/><path d="M30 30h40v58a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" fill="#fff" stroke="#B7C3DB" stroke-width="2"/><path d="M30 54h40v34a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" fill="#005DFF"/><path d="M50 34c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill="#C8D8FF"/><circle cx="62" cy="21" r="3.5" fill="#1DC797"/><path d="M38 66h24M38 73h16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
    chips: `<path d="M24 16h52c-3 10-5 22-5 34s2 24 5 34H24c3-10 5-22 5-34s-2-24-5-34z" fill="#FF9F1C"/><path d="M24 16h52v7H24zM24 77h52v7H24z" fill="#FFB84D"/><path d="M24 23l4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3M24 77l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3" stroke="#D97B00" stroke-width="1.6" fill="none"/><circle cx="50" cy="46" r="13" fill="#FFE08A"/><path d="M42 44c5-4 11-4 16 0M44 51c4-2 8-2 12 0" stroke="#E0A92E" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="35" y="63" width="30" height="7" rx="3.5" fill="#fff" opacity=".9"/>`,
    pouch: `<path d="M22 22 34 10h44v70a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" fill="#fff" stroke="#B7C3DB" stroke-width="2.5"/><path d="M22 22 34 10v12z" fill="#E1E7F3"/><path d="M22 50c14-6 28 6 56-2v32a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" fill="#005DFF"/><path d="M50 26c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill="#C8D8FF"/><path d="M31 66h30M31 74h20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    banana: `<path d="M50 30c-6 18-22 30-38 34 10 6 30 2 42-14z" fill="#FFD23F" stroke="#D9A400" stroke-width="2"/><path d="M50 30c6 18 22 30 38 34-10 6-30 2-42-14z" fill="#FFD23F" stroke="#D9A400" stroke-width="2"/><path d="M50 34c-4 20-2 40 6 56-8 2-18-4-20-14 0-14 6-30 14-42z" fill="#FFE27A" stroke="#D9A400" stroke-width="2"/><rect x="46" y="12" width="8" height="20" rx="3" fill="#7A5A1E"/><circle cx="29" cy="57" r="2.2" fill="#8B6B1E"/><circle cx="71" cy="53" r="2.4" fill="#8B6B1E"/><circle cx="46" cy="72" r="2" fill="#8B6B1E"/>`,
    apple: `<path d="M28 18c0-6 44-6 44 0 0 8-10 10-10 16v28c0 6 10 8 10 16 0 8-44 8-44 0 0-8 10-10 10-16V34c0-6-10-8-10-16z" fill="#FFF3D6" stroke="#E5C88E" stroke-width="2"/><path d="M28 18c0 7 9 9 9 14 4-2 22-2 26 0 0-5 9-7 9-14 0-8-44-8-44 0z" fill="#FF5A5F"/><path d="M28 80c0 7 44 7 44 0 0-7-9-9-9-14-4 2-22 2-26 0 0 5-9 7-9 14z" fill="#FF5A5F"/><path d="M50 12V4" stroke="#7A5A1E" stroke-width="3.5" stroke-linecap="round"/><path d="M51 8c6-6 12-5 15-3-4 5-10 6-15 3z" fill="#1DC797"/><ellipse cx="46" cy="44" rx="2.5" ry="4" fill="#5A3A12"/><ellipse cx="54" cy="53" rx="2.5" ry="4" fill="#5A3A12"/>`,
    food: `<ellipse cx="50" cy="62" rx="44" ry="22" fill="#F4F6FA" stroke="#C9D1E0" stroke-width="2"/><ellipse cx="50" cy="60" rx="32" ry="14" fill="#E3E8F1"/><ellipse cx="64" cy="44" rx="18" ry="11" fill="#E3B26B" stroke="#C48E45" stroke-width="2"/><circle cx="58" cy="42" r="2" fill="#B07A35"/><circle cx="70" cy="46" r="1.8" fill="#B07A35"/><path d="M24 60c3-12 16-16 24-13 9-4 20 1 20 13z" fill="#FFFDF5" stroke="#E7DFC8" stroke-width="1.5"/><path d="M52 62c5-8 16-8 22 0z" fill="#E8A33D"/><path d="M32 54h4M40 50h4M44 56h4" stroke="#E7DFC8" stroke-width="2" stroke-linecap="round"/>`,
    tea: `<path d="M50 14v16" stroke="#9A9486" stroke-width="2"/><rect x="39" y="3" width="22" height="13" rx="2.5" fill="#1DC797"/><path d="M26 30h48l-4 54a6 6 0 0 1-6 5H36a6 6 0 0 1-6-5z" fill="#F1E6D2" stroke="#CDB78F" stroke-width="2"/><path d="M31 56c10 4 28 4 38 0l-2 27a5 5 0 0 1-5 4H38a5 5 0 0 1-5-4z" fill="#A86B3C" opacity=".8"/><path d="M26 30h48" stroke="#CDB78F" stroke-width="5"/><circle cx="43" cy="70" r="2" fill="#6B3E1A"/><circle cx="55" cy="76" r="2" fill="#6B3E1A"/><circle cx="58" cy="66" r="1.6" fill="#6B3E1A"/>`,
    egg: `<path d="M8 52l6-6 6 5 6-7 6 6 6-6 6 7v4c0 14-9 24-21 24S8 69 8 56z" fill="#FFF1DE" stroke="#DDBF96" stroke-width="2"/><path d="M50 44l6-6 6 5 6-7 6 6 6-6 6 7v4c0 14-9 24-21 24S50 61 50 48z" fill="#F7E3C4" stroke="#DDBF96" stroke-width="2"/><path d="M14 56c7 3 22 3 28 0M56 48c7 3 22 3 28 0" stroke="#EFD2A8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    flowers: `<path d="M70 64c10-4 18 0 20 6-8 4-16 2-20-6zM20 66c-8-2-13 4-13 8 8 2 13-2 13-8z" fill="#1DC797"/><circle cx="34" cy="40" r="17" fill="#FF9F1C"/><circle cx="64" cy="36" r="15" fill="#FFB627"/><circle cx="50" cy="64" r="18" fill="#FF8C00"/><g fill="none" stroke-width="3.2" stroke-dasharray="3 4"><circle cx="34" cy="40" r="11.5" stroke="#FFC46B"/><circle cx="64" cy="36" r="10" stroke="#FFD27A"/><circle cx="50" cy="64" r="12.5" stroke="#FFB04D"/></g><circle cx="34" cy="40" r="5.5" fill="#D96500"/><circle cx="64" cy="36" r="5" fill="#E08A00"/><circle cx="50" cy="64" r="6" fill="#C95A00"/>`,
    coconut: `<path d="M10 50a40 36 0 0 0 80 0z" fill="#7A4A22"/><path d="M20 62l6 5M34 73l4 6M60 75l2 6M76 64l6 5" stroke="#4E2E12" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="50" cy="50" rx="40" ry="10" fill="#FFFDF5" stroke="#7A4A22" stroke-width="3"/><ellipse cx="50" cy="50" rx="30" ry="6.5" fill="#F1E6D2"/>`,
    battery: `<rect x="44" y="7" width="12" height="9" rx="2" fill="#9AA3B4"/><rect x="30" y="14" width="40" height="76" rx="7" fill="#1A1A1A"/><path d="M30 21a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7v19H30z" fill="#FF9F1C"/><path d="M44 27h12M50 21v12" stroke="#1A1A1A" stroke-width="3.5" stroke-linecap="round"/><path d="M52 52l-8 13h10l-8 14" stroke="#FFD23F" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M36 20v64" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>`,
    paint: `<path d="M24 32C24 6 76 6 76 32" stroke="#5A6272" stroke-width="3.5" fill="none"/><rect x="22" y="30" width="56" height="58" rx="4" fill="#C9CFDA"/><rect x="22" y="44" width="56" height="30" fill="#005DFF"/><path d="M42 56c4-5 11-3 13 2 2 6-6 10-10 6-4 0-6-4-3-8z" fill="#C8D8FF"/><ellipse cx="50" cy="30" rx="28" ry="7" fill="#E3E7EE" stroke="#9AA3B4" stroke-width="2"/><ellipse cx="50" cy="30" rx="21" ry="4.5" fill="#1DC797"/><path d="M29 31c0 6 4 6 4 15 0 3 4 3 4 0V33z" fill="#1DC797"/>`,
    spray: `<rect x="44" y="6" width="12" height="8" rx="2" fill="#1A1A1A"/><path d="M56 9h8" stroke="#1A1A1A" stroke-width="3"/><circle cx="72" cy="8" r="2.5" fill="#9DBBF5"/><circle cx="78" cy="13" r="2" fill="#9DBBF5"/><circle cx="77" cy="3" r="1.8" fill="#9DBBF5"/><path d="M36 22c0-8 28-8 28 0z" fill="#9AA3B4"/><rect x="34" y="22" width="32" height="68" rx="5" fill="#FFD23F"/><rect x="34" y="40" width="32" height="28" fill="#1A1A1A"/><path d="M50 44l10 18H40z" fill="#FFD23F"/><path d="M50 50v6M50 59v.5" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round"/><path d="M39 26v58" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`,
    cfl: `<g fill="none" stroke-linecap="round"><path d="M34 12h32c6 0 6 12 0 12H34c-6 0-6 12 0 12h32c6 0 6 12 0 12H34" stroke="#C3CDE2" stroke-width="12"/><path d="M34 12h32c6 0 6 12 0 12H34c-6 0-6 12 0 12h32c6 0 6 12 0 12H34" stroke="#fff" stroke-width="7"/></g><path d="M30 56h40l-4 15H34z" fill="#E9EEF8" stroke="#B7C3DB" stroke-width="2"/><rect x="38" y="71" width="24" height="15" rx="2" fill="#B9C0CC"/><path d="M38 75h24M38 80h24" stroke="#8A93A3" stroke-width="2"/><path d="M46 86h8l-2 7h-4z" fill="#3A3F4A"/><path d="M60 22l-5 6 6 3-3 5" stroke="#FF5A5F" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    meds: `<rect x="12" y="20" width="76" height="60" rx="8" fill="#E9EEF8" stroke="#B7C3DB" stroke-width="2"/><g stroke="#C8D2E6" stroke-width="2" fill="#fff"><ellipse cx="30" cy="36" rx="9" ry="7"/><ellipse cx="50" cy="36" rx="9" ry="7"/><ellipse cx="70" cy="36" rx="9" ry="7"/><ellipse cx="30" cy="56" rx="9" ry="7"/><ellipse cx="50" cy="56" rx="9" ry="7"/><ellipse cx="70" cy="56" rx="9" ry="7" fill="#E9EEF8" stroke-dasharray="3 3"/></g><g fill="#FF5A5F"><ellipse cx="30" cy="36" rx="5.5" ry="4"/><ellipse cx="50" cy="36" rx="5.5" ry="4"/><ellipse cx="70" cy="36" rx="5.5" ry="4"/><ellipse cx="30" cy="56" rx="5.5" ry="4"/><ellipse cx="50" cy="56" rx="5.5" ry="4"/></g><path d="M12 68h76v4a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#005DFF"/><path d="M22 74h22" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    thermo: `<g transform="rotate(-35 50 50)"><rect x="43" y="4" width="14" height="74" rx="7" fill="#F4F7FF" stroke="#B7C3DB" stroke-width="2"/><rect x="47.5" y="38" width="5" height="44" rx="2.5" fill="#9AA3B4"/><circle cx="50" cy="83" r="11" fill="#B9C0CC" stroke="#8A93A3" stroke-width="2"/><path d="M57 14h-5M57 22h-5M57 30h-5M57 38h-5M57 46h-5M57 54h-5M57 62h-5" stroke="#8A93A3" stroke-width="1.6"/></g><circle cx="80" cy="80" r="3.2" fill="#9AA3B4"/><circle cx="87" cy="87" r="2.2" fill="#9AA3B4"/><circle cx="86" cy="76" r="1.6" fill="#9AA3B4"/>`
  };

  /* level 1 = obvious, level 2 = tricky */
  B.ITEMS = [
    { id: 'pet', name: 'PET Bottle', bin: 'dry', level: 1, tip: 'Plastic bottles are DRY waste. Empty them, crush them and keep the cap on.' },
    { id: 'can', name: 'Soda Can', bin: 'dry', level: 1, tip: 'Aluminium cans are DRY waste. Metal can be recycled again and again.' },
    { id: 'news', name: 'Newspaper', bin: 'dry', level: 1, tip: 'Paper is DRY waste. Keep it clean and dry so it can be recycled.' },
    { id: 'box', name: 'Cardboard Box', bin: 'dry', level: 1, tip: 'Cardboard is DRY waste. Flatten boxes before you bin them.' },
    { id: 'glass', name: 'Glass Bottle', bin: 'dry', level: 1, tip: 'Glass bottles are DRY waste. Wrap broken glass before you hand it over.' },
    { id: 'tetra', name: 'Tetra Pak', bin: 'dry', level: 2, tip: 'Tetra Paks are DRY waste. Rinse them, flatten them and keep them dry.' },
    { id: 'chips', name: 'Chips Packet', bin: 'dry', level: 2, tip: 'Chips packets are DRY waste. Multi-layer plastic gets recycled too.' },
    { id: 'pouch', name: 'Milk Pouch', bin: 'dry', level: 2, tip: 'Milk pouches are DRY waste. Rinse them first so they stay clean.' },
    { id: 'banana', name: 'Banana Peel', bin: 'wet', level: 1, tip: 'Fruit peels are WET waste. They turn into rich compost.' },
    { id: 'apple', name: 'Apple Core', bin: 'wet', level: 1, tip: 'Fruit scraps are WET waste. Keep them out of the dry bin.' },
    { id: 'food', name: 'Leftover Food', bin: 'wet', level: 1, tip: 'Leftover food is WET waste. Mixing it with dry waste spoils recycling.' },
    { id: 'tea', name: 'Used Tea Bag', bin: 'wet', level: 2, tip: 'Used tea bags and tea leaves are WET waste. Compost them.' },
    { id: 'egg', name: 'Eggshells', bin: 'wet', level: 2, tip: 'Eggshells are WET waste. They add calcium to compost.' },
    { id: 'flowers', name: 'Puja Flowers', bin: 'wet', level: 2, tip: 'Used puja flowers are WET waste. They compost beautifully.' },
    { id: 'coconut', name: 'Coconut Shell', bin: 'wet', level: 2, tip: 'Coconut shells are WET (organic) waste.' },
    { id: 'battery', name: 'Used Battery', bin: 'haz', level: 1, tip: 'Batteries are HAZARDOUS. Never mix them with dry or wet waste.' },
    { id: 'thermo', name: 'Mercury Thermometer', bin: 'haz', level: 1, tip: 'Mercury thermometers are HAZARDOUS. Handle them with care.' },
    { id: 'cfl', name: 'CFL Bulb', bin: 'haz', level: 2, tip: 'CFL bulbs contain mercury, so they are HAZARDOUS waste.' },
    { id: 'meds', name: 'Expired Medicines', bin: 'haz', level: 2, tip: 'Expired medicines are HAZARDOUS. Never put them in wet waste.' },
    { id: 'paint', name: 'Old Paint Can', bin: 'haz', level: 2, tip: 'Old paint cans are HAZARDOUS. The chemicals can leak.' },
    { id: 'spray', name: 'Insect Spray Can', bin: 'haz', level: 2, tip: 'Insect spray cans are HAZARDOUS. Keep them away from heat.' }
  ];
  B.ITEMS.forEach(it => { it.svg = svg(ART[it.id]); });
  B.itemById = id => B.ITEMS.find(i => i.id === id);

  /* ---------- Bin artwork ---------- */
  const ICONS = {
    dry: c => `<g fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M46.5 80A14 14 0 0 1 72 76"/><path d="M65.5 75.5L72 76l2-6.5"/><path d="M73.5 88A14 14 0 0 1 48 92"/><path d="M54.5 92.5L48 92l-2 6.5"/></g>`,
    wet: c => `<path d="M46 94c0-18 11-28 28-30-1 17-12 28-28 30z" fill="${c}"/><path d="M46 94c5-10 12-17 21-23" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    haz: c => `<path d="M60 62l17 30H43z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M60 72v9M60 87v.5" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`
  };

  B.binBodySVG = key => {
    const b = B.BINS[key];
    return svg(
      `<path d="M14 26h92l-9 112a8 8 0 0 1-8 7H31a8 8 0 0 1-8-7z" fill="${b.color}"/>` +
      `<path d="M14 26h92l-1.2 14H15.2z" fill="${b.dark}" opacity=".55"/>` +
      `<path d="M40 44l2 88M60 44v88M80 44l-2 88" stroke="${b.dark}" stroke-width="4" opacity=".4" stroke-linecap="round"/>` +
      `<path d="M24 44l6 86" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>` +
      `<ellipse cx="60" cy="24" rx="49" ry="8" fill="#0A1633"/>` +
      `<rect x="8" y="18" width="104" height="10" rx="5" fill="${b.dark}"/>` +
      `<rect x="25" y="56" width="70" height="56" rx="10" fill="#fff"/>` +
      `<g transform="translate(60 76) scale(.78) translate(-60 -80)">` + ICONS[key](b.color) + `</g>` +
      `<circle cx="32" cy="142" r="7.5" fill="#1A1A1A"/><circle cx="88" cy="142" r="7.5" fill="#1A1A1A"/><circle cx="32" cy="142" r="3" fill="#777"/><circle cx="88" cy="142" r="3" fill="#777"/>`,
      '0 0 120 150');
  };
  B.binLidSVG = key => {
    const b = B.BINS[key];
    return svg(`<path d="M6 24c0-10 12-17 54-17s54 7 54 17v5H6z" fill="${b.dark}"/><path d="M14 20c8-6 22-8 46-8" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/><rect x="46" y="1" width="28" height="8" rx="4" fill="${b.color}"/>`, '0 0 120 30');
  };
  /* Landing page: full bin with closed lid */
  B.binFullSVG = key => {
    const b = B.BINS[key];
    return svg(
      `<ellipse cx="60" cy="172" rx="50" ry="6" fill="#000" opacity=".12"/>` +
      `<g transform="translate(0 26)">` +
      `<path d="M14 26h92l-9 112a8 8 0 0 1-8 7H31a8 8 0 0 1-8-7z" fill="${b.color}"/>` +
      `<path d="M14 26h92l-1.2 14H15.2z" fill="${b.dark}" opacity=".55"/>` +
      `<path d="M40 44l2 88M60 44v88M80 44l-2 88" stroke="${b.dark}" stroke-width="4" opacity=".4" stroke-linecap="round"/>` +
      `<path d="M24 44l6 86" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>` +
      `<rect x="25" y="56" width="70" height="56" rx="10" fill="#fff"/>` + ICONS[key](b.color) +
      `<circle cx="32" cy="142" r="7.5" fill="#1A1A1A"/><circle cx="88" cy="142" r="7.5" fill="#1A1A1A"/>` +
      `</g><g transform="translate(0 20)"><path d="M6 24c0-10 12-17 54-17s54 7 54 17v5H6z" fill="${b.dark}"/><rect x="46" y="1" width="28" height="8" rx="4" fill="${b.color}"/></g>`,
      '0 0 120 180');
  };

  /* The dustbin bat (used on the landing page) */
  B.batSVG = svg(
    `<rect x="44" y="4" width="12" height="46" rx="6" fill="#1A1A1A"/>` +
    `<path d="M44 12h12M44 20h12M44 28h12M44 36h12" stroke="#444" stroke-width="2"/>` +
    `<path d="M30 52h40l-3 132a10 10 0 0 1-10 10H43a10 10 0 0 1-10-10z" fill="#1DC797"/>` +
    `<rect x="26" y="46" width="48" height="10" rx="5" fill="#12A27A"/>` +
    `<path d="M42 64l1 116M50 64v116M58 64l-1 116" stroke="#12A27A" stroke-width="3" opacity=".6" stroke-linecap="round"/>` +
    `<circle cx="50" cy="118" r="13" fill="#fff"/>` +
    `<g fill="none" stroke="#1DC797" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M42 120.5A8 8 0 0 1 56.5 114"/><path d="M52.5 113.5l4 .5 1-4"/><path d="M58 115.5A8 8 0 0 1 43.5 122"/><path d="M47.5 122.5l-4-.5-1 4"/></g>`,
    '0 0 100 200');

  B.svgDataUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
})(window.BIFS);
