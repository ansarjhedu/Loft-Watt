// Average residential electricity price, cents per kWh, October 2026 (preliminary).
// EIA Electric Power Monthly, Table 5.6.A, read from https://fedratecalc.com/electricity-rates-by-state/
export const month = 'October 2026';
export const rates = Object.fromEntries(`US:18.64, AL:16.80, AK:28.54, AZ:15.46, AR:13.84, CA:32.78, CO:17.04, CT:25.26, DE:19.90, DC:26.66, FL:15.38, GA:15.11, HI:49.68, ID:13.25, IL:19.95, IN:18.14, IA:14.45, KS:15.45, KY:14.17, LA:13.50, ME:30.44, MD:22.20, MA:30.94, MI:22.84, MN:15.80, MS:15.34, MO:13.46, MT:15.12, NE:13.73, NV:13.77, NH:29.24, NJ:23.36, NM:16.15, NY:28.59, NC:16.77, ND:13.42, OH:19.77, OK:14.66, OR:16.37, PA:22.14, RI:34.22, SC:16.95, SD:15.75, TN:13.21, TX:16.17, UT:12.78, VT:25.77, VA:17.89, WA:15.04, WV:16.76, WI:18.94, WY:15.75`.split(', ').map(p => { const [k, v] = p.split(':'); return [k, +v]; }));
export const states = Object.fromEntries('US:United States average,AL:Alabama,AK:Alaska,AZ:Arizona,AR:Arkansas,CA:California,CO:Colorado,CT:Connecticut,DE:Delaware,DC:District of Columbia,FL:Florida,GA:Georgia,HI:Hawaii,ID:Idaho,IL:Illinois,IN:Indiana,IA:Iowa,KS:Kansas,KY:Kentucky,LA:Louisiana,ME:Maine,MD:Maryland,MA:Massachusetts,MI:Michigan,MN:Minnesota,MS:Mississippi,MO:Missouri,MT:Montana,NE:Nebraska,NV:Nevada,NH:New Hampshire,NJ:New Jersey,NM:New Mexico,NY:New York,NC:North Carolina,ND:North Dakota,OH:Ohio,OK:Oklahoma,OR:Oregon,PA:Pennsylvania,RI:Rhode Island,SC:South Carolina,SD:South Dakota,TN:Tennessee,TX:Texas,UT:Utah,VT:Vermont,VA:Virginia,WA:Washington,WV:West Virginia,WI:Wisconsin,WY:Wyoming'.split(',').map(p => p.split(':')));
/** Cost in dollars of running `watts` for `hours` at a state's average price. */
export const cost = (watts, hours, st = 'US') => (watts / 1000) * hours * rates[st] / 100;
/** "28¢" under a dollar, "$6.71" from a dollar up. */
export const money = d => d < 1 ? `${+(d * 100).toFixed(d < 0.1 ? 1 : 0)}¢` : `$${d.toFixed(2)}`;
export const run = (w, h, st) => money(cost(w, h, st));
