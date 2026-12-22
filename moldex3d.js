// Injection-moulding studies. A study appears on the site only when published is true.
// Put images in assets/img/ and fill in only numbers read from your own Moldex3D runs.
window.STUDIES = [
  { published: false, title: 'Gate location on a thin-wall enclosure', material: 'ABS',
    question: 'Where should the gate go so that weld lines stay away from the screw bosses and the display window?',
    image: 'assets/img/enclosure-weld-lines.png', alt: 'Weld lines for the three gate options',
    result: '', decision: '', repo: '' },
  { published: false, title: 'Cooling layout and warpage of a lid', material: 'PP',
    question: 'How much warpage and cycle time does a better cooling layout save on a flat part?',
    image: 'assets/img/lid-warpage.png', alt: 'Z displacement for the three cooling layouts',
    result: '', decision: '', repo: '' },
  { published: false, title: 'Fibre orientation in a glass-filled bracket', material: 'PA66-GF30',
    question: 'How does gate position change fibre alignment at the loaded corner?',
    image: 'assets/img/bracket-fibres.png', alt: 'Fibre orientation for the two gate options',
    result: '', decision: '', repo: '' }
];
{
  const box = document.getElementById('moulding'), live = window.STUDIES.filter(s => s.published);
  if (box && live.length) {
    box.hidden = false; const nav = document.getElementById('nav-moulding'); if (nav) nav.hidden = false;
    for (const s of live) {
      const a = document.createElement('article'), add = (tag, text) => { if (!text) return; const e = document.createElement(tag); e.textContent = text; a.append(e); return e; };
      const im = document.createElement('img'); im.src = s.image; im.alt = s.alt; im.loading = 'lazy'; a.append(im);
      add('h3', `${s.title} (${s.material})`); add('p', s.question); add('p', s.result); add('p', s.decision);
      if (s.repo) { const l = add('a', 'Set-up, mesh check and full results'); l.href = s.repo; }
      box.querySelector('.studies').append(a);
    }
  }
}
