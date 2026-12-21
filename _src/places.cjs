// Sponsor and shop entries share the same addresses, logos and contact details.
const stores = [
  {
    id: 'man-cave', name: 'Man Cave Warehouse',
    street: '1575 Cattlemen Rd', city: 'Sarasota', zip: '34232', phone: '941-667-0222',
    url: 'https://www.themancavewarehouse.com/', logo: 'logos/mancave-logo.png',
    photo: 'venues/mancave-exterior.png', alt: 'Man Cave Warehouse on Cattlemen Road',
    info: 'Shop for darts, flights, barrels, shafts, dartboards and other accessories. If you’re matching a broken part, bring the dart with you.',
    hours: 'Tuesday–Saturday, 10 AM–5 PM. Monday by appointment. Closed Sunday.'
  },
  {
    id: 'louies', name: 'Louie’s Bicycles',
    street: '14580 Tamiami Trail, Unit C', city: 'North Port', zip: '34287', phone: '941-423-2613',
    url: 'https://www.louiesbicycles.com/dart-supplies/4089206',
    photo: 'logos/louiesbicycleshop-logo.png', alt: 'Louie’s Bicycle Shop',
    info: 'The bike shop also sells dartboards, shafts, chalkboards and custom darts. Ask the staff about the dart supplies section.'
  },
  {
    id: 'daves', name: 'Dave’s Dart Shop',
    street: '3048 Del Prado Blvd S, Suite 125', city: 'Cape Coral', zip: '33904', phone: '386-672-3223',
    url: 'https://davesdarts.com/', photo: 'logos/davesdartshop-logo.png', alt: 'Dave’s Dart Shop window sign',
    info: 'A specialty dart shop south of Sarasota. Call before making the trip to check hours and stock. The shop takes calls only, no texts.'
  }
];
const sponsors = [
  { ...stores[0], description: 'The Sarasota store supports the TDLS State Team and gives local players a place to pick up darts, flights, shafts, barrels and boards.' },
  {
    id: 'triyield', name: 'TriYield', logo: 'logos/triyield.png', url: 'https://www.triyield.com/',
    description: 'Based in Arcadia, TriYield works with growers on agricultural technology. Its sponsorship helps the TDLS State Team represent Sarasota in Florida competition.'
  }
];
module.exports = {stores, sponsors};
