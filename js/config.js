/* Change these values to reuse the site for another café.
   Dish names also live in index.html (menu list and JSON-LD). Keep them the same. */
const SITE = {
  name: 'Cafesito Coffee & Resto',
  shortName: 'Cafesito',
  addressLine: 'Shop No. 1/2, Ground Floor, Kamal Elite Building, Vidyanagar, Mota Bazar, Anand – 388120',
  timeZone: 'Asia/Kolkata',
  whatsapp: '919265804277', // table requests go here: country code and number, digits only
  opens: 11,   // 24-hour clock
  closes: 23,
  // price: put a number (for example 180) and it shows as ₹180. null hides it.
  // spot: "back" stands behind (glasses), "front" lies flat (plates). size: width in the table picture.
  dishes: [
    { id: 'margherita', name: 'Pure Margherita',      kind: 'Pizza',  img: 'images/pure-margherita-pizza.webp', price: null, spot: 'front', size: 46, start: 1 },
    { id: 'greek',      name: 'Greek Paradise',       kind: 'Pizza',  img: 'images/greek-paradise-pizza.webp',      price: null, spot: 'front', size: 38, start: 0 },
    { id: 'cheese',     name: 'Pure Cheese',          kind: 'Deep pizza', img: 'images/pure-cheese-deep-pizza.webp', price: null, spot: 'front', size: 42, start: 0 },
    { id: 'garlic',     name: 'Chilli Garlic Bread',  kind: 'Bread',  img: 'images/chilli-garlic-bread.webp',     price: null, spot: 'front', size: 34, start: 1 },
    { id: 'shake',      name: 'Chocolate Milk Shake', kind: 'Shake',  img: 'images/chocolate-milk-shake.webp',      price: null, spot: 'back',  size: 17, start: 1 },
    { id: 'berry',      name: 'Berry Berry Smoothie', kind: 'Smoothie', img: 'images/berry-smoothie.webp',    price: null, spot: 'back',  size: 21, start: 1 }
  ]
};
