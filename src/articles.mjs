// The six illustrated guides. The other guides are Markdown files in src/guides.
import { rates, month, cost, money, run, states } from './data.mjs';
import { SOURCES as S } from './sources.mjs';

const bars = (rows, caption) => { const top = Math.max(...rows.map(r => r[1])); return `<figure class="bars">${rows.map(([l, v, t, c]) => `<div><span>${l}</span><i style="--w:${(v / top * 100).toFixed(1)}%;--c:var(--${c || 'amber'})"></i><b>${t}</b></div>`).join('')}<figcaption>${caption}</figcaption></figure>`; };
const HEAT = 1465; // watts of heat in 5,000 BTU per hour
const hr = cop => cost(HEAT / cop, 1);
export const safety = `<aside class="note"><h3>Heater safety</h3><p>Plug the heater straight into a wall outlet, never a power strip. Keep it at least 3 feet from beds, curtains, sofas and clothes. Turn it off when you sleep or leave the room. If the cord, plug or outlet feels hot, unplug it and stop using it.</p></aside>`;

/** Adds the column name to each cell, so that wide tables can stack on phones. */
const labelled = h => h.replace(/<table[^>]*>[\s\S]*?<\/table>/g, t => {
  const heads = [...t.matchAll(/<th>(.*?)<\/th>/g)].map(m => m[1]);
  return `<div class="table">${t.replace(/<table[^>]*>/, '<table class="stack">').replace(/<tr>(<td>.*?)<\/tr>/g, (_, r) => { let i = 0; return `<tr>${r.replace(/<td>/g, () => `<td data-label="${heads[i++]}">`)}</tr>`; })}</div>`;
});
export const illustrated = [
  {
    slug: 'space-heater-running-cost', topic: 'space-heaters', calc: 'heater-high',
    title: 'How much does it cost to run a space heater?',
    desc: `A 1,500 watt space heater costs about ${run(1500, 1)} an hour at the average US electricity price. See the cost by state, by day and by month.`,
    answer: `A 1,500 watt space heater costs about <strong>${run(1500, 1)} an hour</strong> at the average US electricity price. Left on full for 24 hours, that is ${run(1500, 24)}.`,
    first: `<h2>The cost by hour, day and month</h2><p>Most plug-in heaters use up to 1,500 watts on high. The electricity price here is the US home average of ${rates.US}¢ per kilowatt-hour (kWh) for ${month}.</p>
<table><thead><tr><th>Setting</th><th>1 hour</th><th>8 hours</th><th>24 hours</th><th>8 hours a day for 30 days</th></tr></thead><tbody>${[1500, 750].map(w => `<tr><td>${w.toLocaleString('en-US')} watts</td><td>${run(w, 1)}</td><td>${run(w, 8)}</td><td>${run(w, 24)}</td><td>${run(w, 240)}</td></tr>`).join('')}</tbody></table>
<p>These are upper limits. A heater with a thermostat switches off once the room is warm, so the real cost is often lower.</p>`,
    rest: `<h2>The same heater costs far more in some states</h2><p>Your electricity price matters as much as the heater. An hour on high costs almost four times as much in Hawaii as in Utah.</p>
${bars(['HI', 'CA', 'NY', 'US', 'TX', 'UT'].map(s => [s === 'US' ? 'US average' : states[s], cost(1500, 1, s), run(1500, 1, s), s === 'US' ? 'pine' : 'amber']), `Cost of one hour at 1,500 watts, using average home electricity prices for ${month}.`)}
<h2>Work it out from your own bill</h2><ol><li>Find the watts on the heater’s label and divide by 1,000. A 1,500 watt heater uses 1.5 kWh each hour.</li><li>Find the price per kWh on your bill. Include delivery charges if they are billed per kWh.</li><li>Multiply the two. At ${rates.US}¢, that is 1.5 × ${rates.US}¢, or about ${run(1500, 1)}.</li></ol><p>The <a href="running-cost-calculator.html">running cost calculator</a> does this for you, for any appliance.</p>
<h2>When a space heater saves money</h2><p>It can cost less to warm the one small room you are using than the whole home, according to the Department of Energy. The saving disappears if you leave the main heating where it was and add the heater on top. Turn the main thermostat down first.</p>${safety}`,
    sources: [S.eia, S.doeSmall, S.cpsc],
  },
  {
    slug: 'space-heater-vs-oil-filled-radiator', topic: 'space-heaters',
    title: 'Space heater vs oil-filled radiator: which is cheaper to run?',
    desc: 'At the same wattage, a space heater and an oil-filled radiator cost the same per hour. The right pick depends on how long you use the room.',
    answer: 'Neither. At the same wattage they <strong>cost the same per hour</strong> and give the same heat. Choose an oil-filled radiator for hours of steady warmth, and a radiant or fan heater for a short burst.',
    first: `<h2>Why the running cost is the same</h2><p>Electric resistance heating turns all the electricity it uses into heat. That is true of a $30 fan heater and a much dearer oil-filled radiator. At 1,500 watts, both cost about ${run(1500, 1)} an hour at the average US price.</p><p>So ignore boxes that promise “low-cost heat”. Compare how each one <em>delivers</em> the heat.</p>`,
    rest: `<h2>Which one suits the room</h2><div class="versus"><section><h3>Oil-filled radiator</h3><ul><li>Oil inside stores heat, so it switches on and off less often</li><li>Gives steady background warmth</li><li>Slow to warm up and heavier to move</li><li>Good for a home office or an evening in one room</li></ul></section><section><h3>Radiant or fan heater</h3><ul><li>Radiant heaters warm people and objects in front of them</li><li>Fan heaters warm the air quickly</li><li>The warmth fades soon after you switch off</li><li>Good for twenty minutes at a desk or getting dressed</li></ul></section></div>
<h2>What does cut the cost</h2><ul><li><strong>A thermostat.</strong> It stops the heater from overheating the room, which is wasted money.</li><li><strong>The right size.</strong> Use the sizing table on the box, and don’t buy bigger than the room needs.</li><li><strong>Fewer hours.</strong> A radiator you forget about costs more than a fan heater you switch off.</li><li><strong>A heat pump.</strong> It moves heat instead of making it, so it can use about half the electricity. See <a href="cheapest-way-to-heat-a-room.html">the cheapest ways to heat a room</a>.</li></ul>${safety}`,
    sources: [S.doeSmall, S.doeRes, S.cpsc, S.eia],
  },
  {
    slug: 'window-heat-pump-115v', topic: 'heat-pumps',
    title: '115V window heat pumps: which ones still heat in freezing weather?',
    desc: 'Many 115 volt window heat pumps stop heating at about 40°F. See which plug-in models are rated for real cold, and what renters should check first.',
    answer: 'Many 115 volt window units <strong>stop heating at around 40°F</strong> outside. Two plug-in models made for cold weather, from Midea and Gradient, are rated down to -13°F.',
    first: `<h2>Check the lowest outdoor temperature first</h2><p>The voltage only tells you the unit runs from an ordinary outlet. It says nothing about winter. The figure to look for is the lowest outdoor temperature at which the heat pump still heats.</p>
<table class="stack"><thead><tr><th>Model</th><th>Plugs into</th><th>Heats down to</th><th>Below that</th></tr></thead><tbody>
<tr><td>Midea Packaged Window Heat Pump</td><td>Standard 15 amp outlet</td><td><strong>-13°F</strong></td><td>Outside its rating</td></tr><tr><td>Gradient All-Weather 120V</td><td>120 volt outlet</td><td><strong>-13°F</strong></td><td>Outside its rating</td></tr><tr><td>Friedrich Kuhl 10,000 BTU</td><td>115 volt outlet</td><td>40°F</td><td>Backup varies, ask the seller</td></tr><tr><td>Soleus Air 10,000 BTU</td><td>115 volt outlet</td><td>40°F</td><td>No heat</td></tr><tr><td>Midea 12,000 BTU U-shaped</td><td>115 volt outlet</td><td>41°F</td><td>No heat</td></tr><tr><td>Keystone 8,000 BTU</td><td>115 volt outlet</td><td>41°F</td><td>No heat</td></tr></tbody></table><p class="small">Published specifications, checked December 27, 2026. We have not tested these units. 115 and 120 volts describe the same standard US outlet.</p>`,
    rest: `<h2>Cold weather makes any heat pump less efficient</h2><p>Efficiency is given as a coefficient of performance, or COP. A COP of 2 means two units of heat for each unit of electricity. A space heater is always 1.</p>
${bars([['47°F outside', 4.04, '4.04', 'sand'], ['17°F outside', 2.37, '2.37', 'sage'], ['5°F outside', 2.06, '2.06', 'pine'], ['Space heater', 1, '1.00', 'amber']], 'Heat delivered per unit of electricity. Heat pump figures are for the Gradient cold-weather window unit.')}
<p>Even at 5°F it still delivers about twice the heat of a space heater for the same money. Midea lists a similar 2.0 at 5°F, falling to 1.41 at -13°F.</p>
<h2>What to check before you buy one for a rental</h2><ul><li><strong>Permission.</strong> Many leases have rules on anything that sits in or outside a window. Get approval in writing.</li><li><strong>Weight.</strong> The Midea cold-weather unit weighs 130 pounds. Plan on two people and the maker’s mounting bracket.</li><li><strong>Window type and sill.</strong> Measure the opening and sill depth against the maker’s installation guide.</li><li><strong>The outlet.</strong> These units can draw up to about 10 amps. Older wiring may struggle if a heater shares the circuit, so ask your landlord or an electrician.</li><li><strong>Price and supply.</strong> The two cold-weather models had no listed retail price when checked. The milder Keystone unit was $599.99.</li></ul>
<h2>Which kind you need</h2><p>If winter rarely drops below 40°F where you live, a cheaper unit may cover most days. If it freezes for weeks, only a cold-weather model makes sense, or you will be back on a space heater on the coldest nights.</p>`,
    sources: [S.midea, S.calmta, S.compare],
  },
  {
    slug: 'portable-heat-pump-dual-hose', topic: 'heat-pumps',
    title: 'Portable heat pumps: is a dual hose worth it?',
    desc: 'A dual-hose portable heat pump draws outdoor air through its own hose, so it doesn’t pull drafts into your room. See when it is worth paying more.',
    answer: '<strong>Yes, for most rooms you use every day.</strong> A single hose blows your indoor air outside, which pulls hot or cold drafts back in. A second hose avoids most of that.',
    first: `<h2>What the second hose does</h2><div class="versus flow"><section><h3>Single hose</h3><svg viewBox="0 0 300 170" role="img" aria-label="Room air goes out through one hose, and outdoor air leaks in under the door"><rect x="50" y="14" width="200" height="140" rx="6" class="rm"/><rect x="112" y="66" width="52" height="82" rx="9" class="un"/><path d="M164 86H286" class="out"/><path d="M12 142H100" class="leak"/><text x="176" y="74">air out</text><text x="56" y="128" >draft</text></svg><p>Room air is used once and pushed outside. Replacement air leaks in around doors and windows.</p></section><section><h3>Dual hose</h3><svg viewBox="0 0 300 170" role="img" aria-label="One hose brings outdoor air to the unit and the other sends it back out"><rect x="14" y="14" width="200" height="140" rx="6" class="rm"/><rect x="62" y="66" width="52" height="82" rx="9" class="un"/><path d="M114 82H286" class="out"/><path d="M288 124H122" class="in"/><text x="134" y="70">air out</text><text x="134" y="112">air in</text></svg><p>Outdoor air comes in one hose and leaves by the other. The room air stays in the room.</p></section></div>`,
    rest: `<h2>Compare the right number on the label</h2><p>Look for <strong>SACC</strong>, the seasonally adjusted cooling capacity. It is a US Department of Energy measure that counts the heat from the hoses and the outdoor air a unit pulls in. A bigger headline BTU figure without SACC beside it can flatter a single-hose unit.</p><p>SACC covers cooling only. For heating, look for the lowest outdoor temperature at which the unit still heats.</p>
<h2>Portable units have limits in winter</h2><ul><li>Most portable heat pumps <strong>stop heating at around 40°F</strong> outside.</li><li>They are less efficient than window heat pumps. One California study estimated they use 43% more heating and cooling energy in apartments.</li><li>The hoses themselves leak some heat into or out of the room. Keep them short and straight.</li></ul>
<h2>How to choose</h2><div class="versus"><section><h3>Pay for two hoses if</h3><ul><li>You cool or heat the room for hours at a time</li><li>The room is large or already drafty</li><li>You can’t put a unit in the window</li></ul></section><section><h3>One hose may do if</h3><ul><li>The room is small</li><li>You only need it on a few hot days</li><li>Price or storage space matters most</li></ul></section></div><p>If your lease allows a unit in the window, compare <a href="window-heat-pump-115v.html">window heat pumps</a> first.</p>`,
    sources: [['GE Appliances: Single hose and dual hose portable units', 'https://products.geappliances.com/appliance/gea-support-search-content?contentId=37271'], ['US Department of Energy test rule for portable air conditioners, June 2016', 'https://www.govinfo.gov/content/pkg/FR-2016-06-01/html/2016-12446.htm'], S.calmta],
  },
  {
    slug: 'apartment-electric-bill-high', topic: 'bills',
    title: 'Why is my apartment electric bill so high? A renter’s checklist',
    desc: 'Work out whether the price or your usage went up, then check the things that use most electricity in an apartment. A checklist you can tick off.',
    answer: 'Compare the <strong>kWh used</strong> on this bill with the same month last year. If it is about the same, the price went up. If it jumped, heating, cooling or hot water is the first place to look.',
    first: `<h2>First, find out which kind of problem you have</h2><div class="versus"><section><h3>kWh about the same</h3><p>Your price rose. US home electricity prices went up by an estimated 5.3% in 2026. Check whether an introductory rate ended, and whether your state lets you choose a supplier.</p></section><section><h3>kWh much higher</h3><p>Something ran more. Heating and cooling make up 52% of the energy used in US homes, so start there, then work down the list below.</p></section></div>`,
    rest: `<h2>Tick these off</h2><p>Your ticks are saved in this browser only.</p><div class="checks" id="checks">${[
      ['The reading is real', 'Look for “estimated” on the bill. If you see it, compare your meter with the number printed.'],
      ['The dates match', 'A 34-day bill looks worse than a 28-day one. Divide the kWh by the number of days.'],
      ['Space heaters are accounted for', `One 1,500 watt heater used 8 hours a day adds about ${run(1500, 240)} in 30 days.`],
      ['The thermostat drops when you are out or asleep', 'Turning it back 7 to 10°F for 8 hours a day can save up to 10% a year on heating and cooling. With a heat pump, keep changes small unless the thermostat is made for one.'],
      ['Laundry runs on warm or cold', 'Switching from hot to warm water can halve the energy used for a load.'],
      ['The fridge seal grips', 'Shut the door on a dollar bill. If it slides out easily, tell your landlord the seal may need replacing.'],
      ['The fridge isn’t too cold', 'Aim for 35 to 38°F in the fridge and 0°F in the freezer.'],
      ['Screens and chargers are off at the wall', 'Put them on one power strip and switch it off. Never plug a space heater into that strip.'],
      ['Old bulbs are gone', 'LED bulbs use roughly a quarter of the electricity of old-style bulbs. Take them with you when you move.'],
    ].map(([a, b], i) => `<label><input type="checkbox" id="check-${i}"><span><b>${a}</b>${b}</span></label>`).join('')}</div>
<h2>What to ask your landlord for</h2><ul><li>Weatherstripping or caulk where you can feel a draft</li><li>The water heater set to 120°F, if you don’t control it</li><li>A repair visit if the heating or cooling runs without stopping</li><li>Confirmation that your meter serves only your apartment</li></ul><p>Send the request in writing with photos and a copy of the bill. If usage is still unexplained, ask your utility to check the meter.</p>`,
    sources: [['US Energy Information Administration: Energy use in homes', 'https://www.eia.gov/energyexplained/use-of-energy/homes.php'], ['Forbes, citing the EIA Short-Term Energy Outlook, December 2026', 'https://www.forbes.com/sites/rrapier/2026/12/13/gas-prices-are-falling-but-your-electric-bill-is-going-up/'], S.thermo, S.esguide, S.eia],
  },
  {
    slug: 'cheapest-way-to-heat-a-room', topic: 'stay-warm',
    title: 'The cheapest way to heat a room in a rental, ranked',
    desc: 'Heating yourself costs least, a window heat pump comes next and a space heater costs most. See the cost per hour side by side.',
    answer: `Warm yourself first: a 100 watt electric blanket costs about <strong>${run(100, 1)} an hour</strong>. To heat the whole room, a window heat pump costs a quarter to a half as much as a space heater.`,
    first: `<h2>Cost per hour, side by side</h2><p>The room options below all deliver the same heat, 5,000 BTU an hour. That is about what a space heater gives on high. The price is the US average of ${rates.US}¢ per kWh.</p>${bars([['Electric blanket, 100 watts*', cost(100, 1), run(100, 1), 'sand'], ['Window heat pump, 47°F outside', hr(4.04), money(hr(4.04)), 'sage'], ['Window heat pump, 17°F outside', hr(2.37), money(hr(2.37)), 'sage'], ['Window heat pump, 5°F outside', hr(2.06), money(hr(2.06)), 'sage'], ['Any plug-in heater', hr(1), money(hr(1)), 'amber']], '*A blanket warms you, not the room, so it is not a like-for-like comparison. Check the wattage on yours. Heat pump figures use the Gradient cold-weather unit’s published efficiency.')}`,
    rest: `<h2>1. Heat yourself, not the air</h2><p>An electric blanket or heated throw uses a small fraction of a heater’s power. Follow the maker’s instructions, and don’t fold it or tuck it in while it is on.</p>
<h2>2. Use a heat pump if your lease allows one</h2><p>A heat pump moves heat from outside instead of making it. The Department of Energy says heat pumps can cut electricity use for heating by about half compared with resistance heaters. The catch is the purchase price and the window. See <a href="window-heat-pump-115v.html">which window units work in freezing weather</a>.</p>
<h2>3. Use a plug-in heater for one small room</h2><p>It is cheap to buy and expensive to run. It makes sense when you turn the main heating down and warm only the room you are in. All types cost the same per unit of heat, as explained in <a href="space-heater-vs-oil-filled-radiator.html">space heater vs oil-filled radiator</a>.</p>
<h2>Where central heating fits in</h2><p>If your building has gas heat, it may beat a plug-in heater even for one room. For the same amount of energy, electricity cost US homes more than three times as much as natural gas in 2015, the year of the federal survey used here. If your rent includes heat, use that before anything you plug in.</p>
<h2>Keep the heat you paid for</h2><ul><li>Close the door of the room you are heating</li><li>Block the gap under it with a towel or draft stopper</li><li>Close curtains at dusk, keeping them clear of any heater</li><li>Ask your landlord to seal drafty windows</li></ul>${safety}`,
    sources: [S.eia, S.calmta, S.doeRes, S.doeSmall, ['US Energy Information Administration: Space and water heating in US homes', 'https://www.eia.gov/todayinenergy/detail.php?id=37433'], S.cpsc],
  },
].map(a => ({ ...a, first: labelled(a.first), rest: labelled(a.rest) }));
