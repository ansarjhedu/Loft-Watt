// A small Markdown reader for the guides, with a few extras:
//   {rate} {rate HI}            electricity price in cents per kWh
//   {run WATTS HOURS [STATE]}   cost of running something
//   :::costbars Caption         bar chart, one "Label | watts | hours | state | color" per line
//   :::bars Caption             bar chart, one "Label | number | text | color" per line
//   :::versus                   side-by-side boxes, one per ### heading
//   :::note Heading             highlighted box
//   :::safety                   the standard heater safety box
import { rates, cost, run } from './data.mjs';

const esc = s => s.replace(/&(?![a-z]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugs = new Set();
export const knowPages = list => list.forEach(s => slugs.add(s));

export const tokens = s => s.replace(/\{(rate|run)([^}]*)\}/g, (all, fn, args) => {
  const a = args.trim().split(/\s+/).filter(Boolean);
  if (fn === 'rate') { const r = rates[a[0] || 'US']; if (!r) throw Error(`Unknown state in ${all}`); return r.toFixed(2); }
  const [w, h, st = 'US'] = a;
  if (!(+w > 0) || !(+h > 0) || !rates[st]) throw Error(`Bad cost token ${all}`);
  return run(+w, +h, st);
});

export const inline = s => esc(tokens(s))
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => {
    if (!/^https?:|^#/.test(u)) { if (!slugs.has(u)) throw Error(`Link to a page that does not exist: ${u}`); u += '.html'; }
    return `<a href="${u}">${t}</a>`;
  })
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
  .replace(/(\w)'(\w)/g, '$1’$2').replace(/(^|[\s(>])"/g, '$1“').replace(/"/g, (m, i, all) => m)
  .replace(/(^|[\s(>“])'/g, '$1‘').replace(/'/g, '’');
// Straight quotes left over are closing ones, except inside HTML tags.
const smart = h => h.split(/(<[^>]+>)/).map((p, i) => i % 2 ? p : p.replace(/"/g, '”')).join('');
const line = s => smart(inline(s));

const bars = (rows, caption) => {
  const top = Math.max(...rows.map(r => r[1]));
  return `<figure class="bars">${rows.map(([l, v, t, c]) => `<div><span>${line(l)}</span><i style="--w:${(v / top * 100).toFixed(1)}%;--c:var(--${c || 'amber'})"></i><b>${line(t)}</b></div>`).join('')}<figcaption>${line(caption)}</figcaption></figure>`;
};
const cells = l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function markdown(src, { safety = '' } = {}) {
  const L = src.split('\n'), out = [];
  let i = 0;
  const until = test => { const got = []; while (i < L.length && test(L[i])) got.push(L[i++]); return got; };
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^:::(\w+) ?(.*)$/))) {
      i++;
      const [, kind, arg] = m;
      if (kind === 'safety') { out.push(safety); continue; }
      const body = until(x => x.trim() !== ':::'); i++;
      const rows = () => body.filter(x => x.trim()).map(cells);
      if (kind === 'costbars') out.push(bars(rows().map(([a, w, h, st = 'US', c]) => [a, cost(+w, +h, st), run(+w, +h, st), c]), arg));
      else if (kind === 'bars') out.push(bars(rows().map(([a, v, t, c]) => [a, +v, t, c]), arg));
      else if (kind === 'versus') out.push(`<div class="versus">${body.join('\n').split(/^### /m).slice(1).map(p => { const [h, ...r] = p.split('\n'); return `<section><h3>${line(h)}</h3>${markdown(r.join('\n'))}</section>`; }).join('')}</div>`);
      else if (kind === 'note') out.push(`<aside class="note"><h3>${line(arg)}</h3>${markdown(body.join('\n'))}</aside>`);
      else throw Error(`Unknown block :::${kind}`);
    } else if ((m = l.match(/^(##|###) (.+)$/))) { i++; const n = m[1].length; out.push(`<h${n}>${line(m[2])}</h${n}>`); }
    else if (l.startsWith('|')) {
      const [head, , ...rows] = until(x => x.startsWith('|')).map(cells);
      const wide = head.length > 3 ? ' class="stack"' : '';
      out.push(`<div class="table"><table${wide}><thead><tr>${head.map(c => `<th>${line(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => {
        if (r.length !== head.length) throw Error(`Table row has ${r.length} cells, not ${head.length}: ${r.join(' | ')}`);
        return `<tr>${r.map((c, k) => `<td data-label="${line(head[k]).replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}">${line(c)}</td>`).join('')}</tr>`;
      }).join('')}</tbody></table></div>`);
    } else if (/^- /.test(l)) out.push(`<ul>${until(x => /^- /.test(x)).map(x => `<li>${line(x.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${until(x => /^\d+\. /.test(x)).map(x => `<li>${line(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else if (l.startsWith('> ')) out.push(`<blockquote>${until(x => x.startsWith('> ')).map(x => `<p>${line(x.slice(2))}</p>`).join('')}</blockquote>`);
    else out.push(`<p>${line(until(x => x.trim() && !/^(\||- |\d+\. |> |:::|##)/.test(x)).join(' '))}</p>`);
  }
  return out.join('\n');
}
