// Topics, and the icon for each guide. flip puts the text panel on the right, when the image's subject is on the left.
export const topics = {
  'heat-pumps': { name: 'Heat pumps', page: 'Heat pumps for apartments and rentals', blurb: 'Window, portable and wall units: what works in a rental, what it costs and how to run it.',
    intro: 'A heat pump gives two to three times as much heat as a space heater for the same electricity, and cools in summer. The catch for renters is the window, the wall and the lease. Start with the type that suits your home, then check the size and the running cost.',
    start: ['how-heat-pumps-work-apartment', 'window-heat-pump-115v', 'mini-split-for-renters'] },
  'space-heaters': { name: 'Space heaters', page: 'Space heater guides: cost, size and safety', flip: true, blurb: 'What they cost, which type suits the room and how to use one safely.',
    intro: 'Every plug-in heater costs the same to run at the same wattage. What matters is choosing the right type for how you use the room, and following a few safety rules every time.',
    start: ['space-heater-running-cost', 'space-heater-safe-overnight', 'what-size-space-heater'] },
  'stay-warm': { name: 'Stay warm', page: 'How to keep an apartment warm', blurb: 'Drafts, windows, thermostats and what your landlord has to provide.',
    intro: 'The cheapest heat is the heat you already paid for. These guides cover fixes that peel off in spring, thermostat settings that work and what to do when the building’s heating isn’t good enough.',
    start: ['apartment-too-cold', 'draft-proof-rental-windows', 'landlord-heat-requirements'] },
  cooling: { name: 'Cooling', page: 'Cooling an apartment', blurb: 'The right AC for your window, what it costs and how to cope without one.',
    intro: 'The window decides which air conditioner you can use, and the size decides whether it works. If you can’t have one, timing, shade and fans go a long way.',
    start: ['portable-ac-vs-window-ac', 'what-size-air-conditioner', 'cool-room-without-ac'] },
  bills: { name: 'Bills', page: 'Electric bills explained for renters', flip: true, blurb: 'What each appliance costs, what’s normal and where to get help.',
    intro: 'Find out whether your bill is normal, what is driving it and which changes are worth your time. Every cost here shows the watts, hours and price behind it.',
    start: ['apartment-electric-bill-high', 'average-electric-bill-1-bedroom', 'help-paying-electric-bill'] },
};
export const popular = ['average-electric-bill-1-bedroom', 'space-heater-running-cost', 'portable-ac-vs-window-ac', 'landlord-heat-requirements', 'best-thermostat-temperature-winter', 'mini-split-for-renters'];
export const winter = ['draft-proof-rental-windows', 'space-heater-safe-overnight', 'prevent-frozen-pipes-renters', 'heat-pump-blowing-cool-air'];
export const guideIcons = {
  'portable-heat-pump-for-garage': 'heat-pumps', 'mini-split-for-renters': 'key', 'mini-split-running-cost': 'coin', 'heat-pump-vs-space-heater-cost': 'heat-pumps', 'heat-pump-vs-gas-furnace-monthly-cost': 'flame', 'how-heat-pumps-work-apartment': 'heat-pumps', 'auxiliary-heat-emergency-heat': 'bills', 'heat-pump-thermostat-setting-winter': 'thermometer', 'heat-pump-blowing-cool-air': 'snow', 'window-heat-pump-vs-mini-split': 'window', 'what-size-heat-pump-for-a-room': 'ruler', 'window-heat-pump-115v': 'plug', 'portable-heat-pump-dual-hose': 'fan',
  'space-heater-running-cost': 'coin', 'space-heater-vs-oil-filled-radiator': 'space-heaters', 'space-heater-safe-overnight': 'moon', 'what-size-space-heater': 'ruler', 'infrared-vs-ceramic-heater': 'flame', 'space-heater-trips-breaker': 'plug', 'space-heater-in-bathroom': 'drop', 'space-heater-pets-kids': 'paw', 'electric-blanket-vs-space-heater': 'blanket', 'baseboard-heater-cost': 'coin', 'electric-fireplace-cost': 'flame',
  'cheapest-way-to-heat-a-room': 'coin', 'apartment-too-cold': 'snow', 'apartment-too-hot-in-winter': 'sun', 'draft-proof-rental-windows': 'window', 'window-insulation-film-renters': 'window', 'thermal-curtains-cellular-shades': 'curtain', 'stop-door-drafts-apartment': 'door', 'landlord-heat-requirements': 'gavel', 'prevent-frozen-pipes-renters': 'drop', 'smart-thermostat-for-renters': 'thermometer', 'best-thermostat-temperature-winter': 'thermometer',
  'portable-ac-vs-window-ac': 'cooling', 'portable-ac-not-blowing-cold': 'wrench', 'window-ac-leaking-water-inside': 'drop', 'air-conditioner-for-sliding-windows': 'window', 'what-size-air-conditioner': 'ruler', 'window-ac-cost': 'coin', 'cool-room-without-ac': 'sun', 'ceiling-fan-cost-direction': 'fan', 'apartment-humidity-dehumidifier': 'drop', 'cover-window-ac-winter': 'snow',
  'apartment-electric-bill-high': 'search', 'average-electric-bill-1-bedroom': 'coin', 'how-to-read-electric-bill': 'bills', 'refrigerator-electricity-cost': 'fridge', 'tv-electricity-cost': 'tv', 'washer-dryer-electricity-cost': 'washer', 'water-heater-electricity-cost': 'drop', 'time-of-use-budget-billing': 'clock', 'help-paying-electric-bill': 'heart', 'standby-power-vampire-appliances': 'plug', 'balcony-solar-for-renters': 'solar', 'oven-vs-air-fryer-cost': 'pan', 'move-in-energy-checklist': 'key',
};
