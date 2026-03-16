const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function generateId() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

// In-memory vendor data – kasi vendors around -25.936628,28.013256 (Centurion) and across Gauteng
// Demo icon URLs: picsum.photos; optional image_url on menu items
let vendors = [
  // --- Centurion / Pretoria area (-25.93–25.95, 28.00–28.03) ---
  {
    id: 'butchery_1',
    name: 'Kasi Fresh Butchery',
    category: 'butchery',
    description: 'Fresh meat packs and braai cuts for the whole kasi. Quality you can trust, prices that work.',
    products: ['chicken', 'meat', 'braai', 'pap', 'boerewors', 'steak', 'sausage', 'chops', 'mince'],
    icon_url: 'https://picsum.photos/seed/butchery1/200/200',
    menu: [
      { id: 'butchery_1_1', name: 'Chicken pack (1kg)', price: 'R80', unit: 'pack', image_url: 'https://picsum.photos/seed/b1chicken/160/160', available: true },
      { id: 'butchery_1_2', name: 'Boerewors', price: 'R60', unit: 'roll', image_url: 'https://picsum.photos/seed/b1boere/160/160', available: true },
      { id: 'butchery_1_3', name: 'Steak (500g)', price: 'R95', unit: 'pack', available: true },
      { id: 'butchery_1_4', name: 'Pap & vleis pack', price: 'R45', unit: 'each', available: true },
      { id: 'butchery_1_5', name: 'Lamb chops (6)', price: 'R120', unit: 'pack', available: true },
      { id: 'butchery_1_6', name: 'Mince (1kg)', price: 'R75', unit: 'pack', available: false },
    ],
    location: { lat: -25.9366, lng: 28.0133 },
    default_hours: '08:00 - 19:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Walk-ins welcome, order ahead on WhatsApp.',
    whatsapp_number: '+27 71 000 1111',
    views: 0,
  },
  {
    id: 'spaza_1',
    name: 'Corner Spaza',
    category: 'spaza',
    description: 'Daily basics, airtime and snacks right on your corner. Open early till late.',
    products: ['airtime', 'data', 'bread', 'milk', 'snacks', 'cold drinks', 'maize meal', 'eggs', 'sugar'],
    icon_url: 'https://picsum.photos/seed/spaza1/200/200',
    menu: [
      { id: 'spaza_1_1', name: 'White bread', price: 'R18', unit: 'loaf', image_url: 'https://picsum.photos/seed/s1bread/160/160', available: true },
      { id: 'spaza_1_2', name: 'Full cream milk 1L', price: 'R22', unit: 'bottle', available: true },
      { id: 'spaza_1_3', name: 'Airtime (any amount)', price: 'R5', unit: 'min', available: true },
      { id: 'spaza_1_4', name: 'Cold drink 500ml', price: 'R15', unit: 'bottle', available: true },
      { id: 'spaza_1_5', name: 'Maize meal 2.5kg', price: 'R42', unit: 'bag', available: true },
      { id: 'spaza_1_6', name: 'Eggs (6)', price: 'R28', unit: 'tray', available: true },
      { id: 'spaza_1_7', name: 'Sugar 2.5kg', price: 'R38', unit: 'bag', available: true },
    ],
    location: { lat: -25.9382, lng: 28.0118 },
    default_hours: '06:00 - 21:00',
    status: 'busy',
    status_updated_at: new Date().toISOString(),
    status_message: 'Queue moving fast, come through.',
    whatsapp_number: '+27 72 111 2222',
    views: 0,
  },
  {
    id: 'food_1',
    name: 'Mama D Food Stall',
    category: 'food_stall',
    description: 'Kotas, bunny chow and vetkoek made fresh. Best in the kasi.',
    products: ['kota', 'bunny chow', 'vetkoek', 'pap', 'stew', 'chicken', 'chips', 'gatsby'],
    icon_url: 'https://picsum.photos/seed/food1/200/200',
    menu: [
      { id: 'food_1_1', name: 'Kota', price: 'R35', unit: 'each', image_url: 'https://picsum.photos/seed/f1kota/160/160', available: true },
      { id: 'food_1_2', name: 'Pap & stew', price: 'R25', unit: 'plate', available: true },
      { id: 'food_1_3', name: 'Bunny chow (quarter)', price: 'R45', unit: 'each', available: true },
      { id: 'food_1_4', name: 'Vetkoek (2)', price: 'R20', unit: 'serving', available: true },
      { id: 'food_1_5', name: 'Chicken & chips', price: 'R55', unit: 'plate', available: true },
      { id: 'food_1_6', name: 'Gatsby (half)', price: 'R65', unit: 'each', available: false },
    ],
    location: { lat: -25.9351, lng: 28.0148 },
    default_hours: '10:00 - 20:00',
    status: 'closingSoon',
    status_updated_at: new Date().toISOString(),
    status_message: 'Last orders in the next 30 minutes.',
    whatsapp_number: '+27 73 333 4444',
    views: 0,
  },
  {
    id: 'spaza_2',
    name: 'Lucky Spaza & Tuck Shop',
    category: 'spaza',
    description: 'Tuck shop favourites, school snacks, airtime and data. Next to the taxi rank.',
    products: ['airtime', 'data', 'chips', 'sweets', 'cold drinks', 'bread', 'cookies', 'simba'],
    icon_url: 'https://picsum.photos/seed/spaza2/200/200',
    menu: [
      { id: 'spaza_2_1', name: 'Simba chips', price: 'R12', unit: 'pack', available: true },
      { id: 'spaza_2_2', name: 'Cold drink 440ml', price: 'R14', unit: 'can', available: true },
      { id: 'spaza_2_3', name: 'Data bundle 1GB', price: 'R49', unit: 'bundle', available: true },
      { id: 'spaza_2_4', name: 'Brown bread', price: 'R19', unit: 'loaf', available: true },
      { id: 'spaza_2_5', name: 'Choc cookie pack', price: 'R15', unit: 'pack', available: true },
      { id: 'spaza_2_6', name: 'Water 500ml', price: 'R10', unit: 'bottle', available: true },
    ],
    location: { lat: -25.9398, lng: 28.0155 },
    default_hours: '05:30 - 22:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Airtime and data available. Walk-ins welcome.',
    whatsapp_number: '+27 74 555 6666',
    views: 0,
  },
  {
    id: 'food_2',
    name: 'Braai Stand Sbu',
    category: 'food_stall',
    description: 'Braai packs, wors rolls and pap on the go. Quick and filling.',
    products: ['braai', 'pap', 'boerewors', 'roll', 'chicken', 'sauce', 'salad'],
    icon_url: 'https://picsum.photos/seed/food2/200/200',
    menu: [
      { id: 'food_2_1', name: 'Wors roll', price: 'R25', unit: 'each', available: true },
      { id: 'food_2_2', name: 'Pap & gravy', price: 'R20', unit: 'plate', available: true },
      { id: 'food_2_3', name: 'Braai pack (chicken + pap)', price: 'R55', unit: 'pack', available: true },
      { id: 'food_2_4', name: 'Chicken quarter', price: 'R35', unit: 'each', available: true },
      { id: 'food_2_5', name: 'Salad (small)', price: 'R15', unit: 'portion', available: true },
    ],
    location: { lat: -25.9340, lng: 28.0098 },
    default_hours: '11:00 - 21:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh off the fire. Order ahead to skip the queue.',
    whatsapp_number: '+27 76 777 8888',
    views: 0,
  },
  {
    id: 'butchery_2',
    name: 'Soweto Meat Market',
    category: 'butchery',
    description: 'Wide range of braai meat and household cuts. Bulk deals on request.',
    products: ['meat', 'braai', 'chicken', 'boerewors', 'steak', 'chops', 'sausage', 'ribs'],
    icon_url: 'https://picsum.photos/seed/butchery2/200/200',
    menu: [
      { id: 'butchery_2_1', name: 'Chicken pieces (2kg)', price: 'R150', unit: 'pack', available: true },
      { id: 'butchery_2_2', name: 'Boerewors (1kg)', price: 'R85', unit: 'roll', available: true },
      { id: 'butchery_2_3', name: 'Pork ribs', price: 'R110', unit: 'kg', available: true },
      { id: 'butchery_2_4', name: 'Beef steak (500g)', price: 'R105', unit: 'pack', available: true },
      { id: 'butchery_2_5', name: 'Mixed braai pack', price: 'R220', unit: 'pack', available: true },
      { id: 'butchery_2_6', name: 'Russian (6)', price: 'R45', unit: 'pack', available: false },
    ],
    location: { lat: -25.9372, lng: 28.0170 },
    default_hours: '07:00 - 18:00',
    status: 'busy',
    status_updated_at: new Date().toISOString(),
    status_message: 'Busy today – order ahead for collection.',
    whatsapp_number: '+27 78 999 0000',
    views: 0,
  },
  {
    id: 'spaza_centurion_1',
    name: 'Thabo\'s Spaza',
    category: 'spaza',
    description: 'Bread, milk, airtime, oil and rice. Your neighbourhood stop.',
    products: ['bread', 'milk', 'airtime', 'data', 'cooking oil', 'rice', 'soap', 'candles'],
    icon_url: 'https://picsum.photos/seed/spazaC1/200/200',
    menu: [
      { id: 'sc1_1', name: 'White bread', price: 'R17', unit: 'loaf', available: true },
      { id: 'sc1_2', name: 'Sunflower oil 750ml', price: 'R32', unit: 'bottle', available: true },
      { id: 'sc1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sc1_4', name: 'Rice 2kg', price: 'R38', unit: 'bag', available: true },
      { id: 'sc1_5', name: 'Milk 1L', price: 'R21', unit: 'bottle', available: true },
    ],
    location: { lat: -25.9328, lng: 28.0182 },
    default_hours: '06:00 - 20:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'We have stock. Come through.',
    whatsapp_number: '+27 81 100 2000',
    views: 0,
  },
  {
    id: 'food_centurion_1',
    name: 'Kota Junction',
    category: 'food_stall',
    description: 'Kotas, gatsbys and chips. Big portions, kasi prices.',
    products: ['kota', 'gatsby', 'chips', 'vienna', 'egg', 'cheese'],
    icon_url: 'https://picsum.photos/seed/kotaJ/200/200',
    menu: [
      { id: 'kj_1', name: 'Kota (quarter)', price: 'R32', unit: 'each', available: true },
      { id: 'kj_2', name: 'Kota (half)', price: 'R45', unit: 'each', available: true },
      { id: 'kj_3', name: 'Gatsby (half)', price: 'R60', unit: 'each', available: true },
      { id: 'kj_4', name: 'Chips only', price: 'R18', unit: 'portion', available: true },
    ],
    location: { lat: -25.9405, lng: 28.0120 },
    default_hours: '09:00 - 19:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Order your kota ahead.',
    whatsapp_number: '+27 82 200 3000',
    views: 0,
  },
  {
    id: 'butchery_centurion_1',
    name: 'Centurion Braai Meat',
    category: 'butchery',
    description: 'Braai meat and chicken. Fresh daily.',
    products: ['braai', 'chicken', 'boerewors', 'steak', 'chops'],
    icon_url: 'https://picsum.photos/seed/butcheryC1/200/200',
    menu: [
      { id: 'bc1_1', name: 'Chicken (whole)', price: 'R95', unit: 'each', available: true },
      { id: 'bc1_2', name: 'Boerewors 1kg', price: 'R82', unit: 'roll', available: true },
      { id: 'bc1_3', name: 'Lamb chops', price: 'R125', unit: 'pack', available: true },
      { id: 'bc1_4', name: 'Mince 1kg', price: 'R78', unit: 'pack', available: true },
    ],
    location: { lat: -25.9335, lng: 28.0065 },
    default_hours: '07:30 - 17:30',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Order for weekend braai.',
    whatsapp_number: '+27 83 300 4000',
    views: 0,
  },
  // --- Johannesburg / CBD area ---
  {
    id: 'spaza_jhb_1',
    name: 'Alex Corner Shop',
    category: 'spaza',
    description: 'Everything you need: airtime, bread, milk, snacks and basics.',
    products: ['airtime', 'data', 'bread', 'milk', 'snacks', 'maize meal', 'eggs'],
    icon_url: 'https://picsum.photos/seed/spazaJ1/200/200',
    menu: [
      { id: 'sj1_1', name: 'Bread', price: 'R18', unit: 'loaf', available: true },
      { id: 'sj1_2', name: 'Milk 1L', price: 'R22', unit: 'bottle', available: true },
      { id: 'sj1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sj1_4', name: 'Maize meal 2.5kg', price: 'R41', unit: 'bag', available: true },
      { id: 'sj1_5', name: 'Cold drink', price: 'R14', unit: 'bottle', available: true },
    ],
    location: { lat: -26.1045, lng: 28.0882 },
    default_hours: '05:00 - 22:00',
    status: 'busy',
    status_updated_at: new Date().toISOString(),
    status_message: 'Queue at till. Airtime always available.',
    whatsapp_number: '+27 84 400 5000',
    views: 0,
  },
  {
    id: 'food_jhb_1',
    name: 'Mama\'s Bunny Chow',
    category: 'food_stall',
    description: 'Bunny chow, curry and roti. Made with love.',
    products: ['bunny chow', 'curry', 'roti', 'beans', 'rice'],
    icon_url: 'https://picsum.photos/seed/foodJ1/200/200',
    menu: [
      { id: 'fj1_1', name: 'Bunny chow (quarter)', price: 'R42', unit: 'each', available: true },
      { id: 'fj1_2', name: 'Bunny chow (half)', price: 'R75', unit: 'each', available: true },
      { id: 'fj1_3', name: 'Curry & rice', price: 'R35', unit: 'plate', available: true },
      { id: 'fj1_4', name: 'Roti (2)', price: 'R12', unit: 'serving', available: true },
    ],
    location: { lat: -26.2022, lng: 28.0468 },
    default_hours: '10:00 - 20:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Curry fresh daily. Order ahead.',
    whatsapp_number: '+27 85 500 6000',
    views: 0,
  },
  {
    id: 'butchery_jhb_1',
    name: 'Joburg Fresh Meat',
    category: 'butchery',
    description: 'Braai meat, chicken and wors. Near taxi rank.',
    products: ['chicken', 'boerewors', 'steak', 'chops', 'braai', 'mince'],
    icon_url: 'https://picsum.photos/seed/butcheryJ1/200/200',
    menu: [
      { id: 'bj1_1', name: 'Chicken pieces 1kg', price: 'R78', unit: 'pack', available: true },
      { id: 'bj1_2', name: 'Boerewors', price: 'R65', unit: 'roll', available: true },
      { id: 'bj1_3', name: 'Steak 500g', price: 'R98', unit: 'pack', available: true },
      { id: 'bj1_4', name: 'Mince 1kg', price: 'R76', unit: 'pack', available: true },
    ],
    location: { lat: -26.1988, lng: 28.0512 },
    default_hours: '07:00 - 18:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh meat daily.',
    whatsapp_number: '+27 86 600 7000',
    views: 0,
  },
  // --- Soweto ---
  {
    id: 'spaza_soweto_1',
    name: 'Vilakazi Spaza',
    category: 'spaza',
    description: 'Bread, milk, airtime, cold drinks and school snacks.',
    products: ['bread', 'milk', 'airtime', 'cold drinks', 'chips', 'sweets'],
    icon_url: 'https://picsum.photos/seed/spazaS1/200/200',
    menu: [
      { id: 'ss1_1', name: 'White bread', price: 'R17', unit: 'loaf', available: true },
      { id: 'ss1_2', name: 'Milk 1L', price: 'R21', unit: 'bottle', available: true },
      { id: 'ss1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'ss1_4', name: 'Simba chips', price: 'R12', unit: 'pack', available: true },
      { id: 'ss1_5', name: 'Fanta 500ml', price: 'R15', unit: 'bottle', available: true },
    ],
    location: { lat: -26.2482, lng: 27.9088 },
    default_hours: '06:00 - 21:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Open. Come through.',
    whatsapp_number: '+27 87 700 8000',
    views: 0,
  },
  {
    id: 'food_soweto_1',
    name: 'Shisa Nyama Zone',
    category: 'food_stall',
    description: 'Shisa nyama, pap, chakalaka and braai meat. Eat in or take away.',
    products: ['shisa nyama', 'braai', 'pap', 'chakalaka', 'chicken', 'wors'],
    icon_url: 'https://picsum.photos/seed/foodS1/200/200',
    menu: [
      { id: 'fs1_1', name: 'Pap & chakalaka', price: 'R25', unit: 'plate', available: true },
      { id: 'fs1_2', name: 'Chicken & pap', price: 'R55', unit: 'plate', available: true },
      { id: 'fs1_3', name: 'Wors & pap', price: 'R45', unit: 'plate', available: true },
      { id: 'fs1_4', name: 'Mixed meat plate', price: 'R85', unit: 'plate', available: true },
    ],
    location: { lat: -26.2512, lng: 27.9125 },
    default_hours: '11:00 - 22:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Braai ready. Order ahead for big groups.',
    whatsapp_number: '+27 88 800 9000',
    views: 0,
  },
  {
    id: 'butchery_soweto_1',
    name: 'Soweto Butchery & Braai',
    category: 'butchery',
    description: 'Braai meat, chicken and wors. Weekend specials.',
    products: ['braai', 'chicken', 'boerewors', 'steak', 'ribs', 'chops'],
    icon_url: 'https://picsum.photos/seed/butcheryS1/200/200',
    menu: [
      { id: 'bs1_1', name: 'Chicken 2kg', price: 'R155', unit: 'pack', available: true },
      { id: 'bs1_2', name: 'Boerewors 1kg', price: 'R88', unit: 'roll', available: true },
      { id: 'bs1_3', name: 'Pork ribs', price: 'R115', unit: 'kg', available: true },
      { id: 'bs1_4', name: 'Lamb chops', price: 'R128', unit: 'pack', available: true },
    ],
    location: { lat: -26.2455, lng: 27.9052 },
    default_hours: '07:00 - 19:00',
    status: 'busy',
    status_updated_at: new Date().toISOString(),
    status_message: 'Weekend rush – order and collect.',
    whatsapp_number: '+27 89 900 1000',
    views: 0,
  },
  // --- Mamelodi (Pretoria east) ---
  {
    id: 'spaza_mamelodi_1',
    name: 'Mamelodi Tuck Shop',
    category: 'spaza',
    description: 'Airtime, data, bread, snacks and cold drinks. Next to school.',
    products: ['airtime', 'data', 'bread', 'snacks', 'cold drinks', 'sweets'],
    icon_url: 'https://picsum.photos/seed/spazaM1/200/200',
    menu: [
      { id: 'sm1_1', name: 'Bread', price: 'R18', unit: 'loaf', available: true },
      { id: 'sm1_2', name: 'Data 500MB', price: 'R29', unit: 'bundle', available: true },
      { id: 'sm1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sm1_4', name: 'Cold drink', price: 'R14', unit: 'bottle', available: true },
      { id: 'sm1_5', name: 'Nik Naks', price: 'R10', unit: 'pack', available: true },
    ],
    location: { lat: -25.7015, lng: 28.3325 },
    default_hours: '06:30 - 20:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Stock available.',
    whatsapp_number: '+27 71 101 2020',
    views: 0,
  },
  {
    id: 'food_mamelodi_1',
    name: 'Mamelodi Kota Spot',
    category: 'food_stall',
    description: 'Kotas, vetkoek and pap. Quick and cheap.',
    products: ['kota', 'vetkoek', 'pap', 'stew', 'chips'],
    icon_url: 'https://picsum.photos/seed/foodM1/200/200',
    menu: [
      { id: 'fm1_1', name: 'Kota', price: 'R33', unit: 'each', available: true },
      { id: 'fm1_2', name: 'Vetkoek (2)', price: 'R18', unit: 'serving', available: true },
      { id: 'fm1_3', name: 'Pap & stew', price: 'R24', unit: 'plate', available: true },
      { id: 'fm1_4', name: 'Chips', price: 'R16', unit: 'portion', available: true },
    ],
    location: { lat: -25.6988, lng: 28.3355 },
    default_hours: '09:00 - 19:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh vetkoek in the morning.',
    whatsapp_number: '+27 72 202 3030',
    views: 0,
  },
  {
    id: 'butchery_mamelodi_1',
    name: 'Mamelodi Meat House',
    category: 'butchery',
    description: 'Chicken, wors and braai meat. Family packs.',
    products: ['chicken', 'boerewors', 'braai', 'mince', 'steak'],
    icon_url: 'https://picsum.photos/seed/butcheryM1/200/200',
    menu: [
      { id: 'bm1_1', name: 'Chicken 1kg', price: 'R79', unit: 'pack', available: true },
      { id: 'bm1_2', name: 'Boerewors', price: 'R62', unit: 'roll', available: true },
      { id: 'bm1_3', name: 'Mince 1kg', price: 'R74', unit: 'pack', available: true },
      { id: 'bm1_4', name: 'Steak 500g', price: 'R92', unit: 'pack', available: true },
    ],
    location: { lat: -25.7042, lng: 28.3298 },
    default_hours: '08:00 - 17:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh meat today.',
    whatsapp_number: '+27 73 303 4040',
    views: 0,
  },
  // --- Soshanguve ---
  {
    id: 'spaza_soshanguve_1',
    name: 'Soshanguve Spaza',
    category: 'spaza',
    description: 'Bread, milk, airtime, maize meal and household basics.',
    products: ['bread', 'milk', 'airtime', 'maize meal', 'oil', 'soap'],
    icon_url: 'https://picsum.photos/seed/spazaSo1/200/200',
    menu: [
      { id: 'sso1_1', name: 'Bread', price: 'R17', unit: 'loaf', available: true },
      { id: 'sso1_2', name: 'Milk 1L', price: 'R21', unit: 'bottle', available: true },
      { id: 'sso1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sso1_4', name: 'Maize meal 2.5kg', price: 'R40', unit: 'bag', available: true },
      { id: 'sso1_5', name: 'Sunlight soap', price: 'R18', unit: 'bar', available: true },
    ],
    location: { lat: -25.5148, lng: 28.0942 },
    default_hours: '05:30 - 21:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Open. All basics in stock.',
    whatsapp_number: '+27 74 404 5050',
    views: 0,
  },
  {
    id: 'food_soshanguve_1',
    name: 'Pap & Vleis Corner',
    category: 'food_stall',
    description: 'Pap, stew, mogodu and tripe. Home-style cooking.',
    products: ['pap', 'stew', 'mogodu', 'tripe', 'beans', 'rice'],
    icon_url: 'https://picsum.photos/seed/foodSo1/200/200',
    menu: [
      { id: 'fso1_1', name: 'Pap & stew', price: 'R26', unit: 'plate', available: true },
      { id: 'fso1_2', name: 'Pap & mogodu', price: 'R45', unit: 'plate', available: true },
      { id: 'fso1_3', name: 'Tripe', price: 'R50', unit: 'plate', available: true },
      { id: 'fso1_4', name: 'Beans & rice', price: 'R22', unit: 'plate', available: true },
    ],
    location: { lat: -25.5112, lng: 28.0975 },
    default_hours: '10:00 - 20:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Warm food ready. Order for collection.',
    whatsapp_number: '+27 75 505 6060',
    views: 0,
  },
  {
    id: 'butchery_soshanguve_1',
    name: 'Soshanguve Fresh Meat',
    category: 'butchery',
    description: 'Braai meat and chicken. Good prices.',
    products: ['chicken', 'braai', 'boerewors', 'chops', 'mince'],
    icon_url: 'https://picsum.photos/seed/butcherySo1/200/200',
    menu: [
      { id: 'bso1_1', name: 'Chicken 1kg', price: 'R77', unit: 'pack', available: true },
      { id: 'bso1_2', name: 'Boerewors', price: 'R80', unit: 'roll', available: true },
      { id: 'bso1_3', name: 'Lamb chops', price: 'R118', unit: 'pack', available: true },
      { id: 'bso1_4', name: 'Mince 1kg', price: 'R73', unit: 'pack', available: true },
    ],
    location: { lat: -25.5175, lng: 28.0910 },
    default_hours: '07:00 - 18:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh daily. Order ahead.',
    whatsapp_number: '+27 76 606 7070',
    views: 0,
  },
  // --- Tembisa ---
  {
    id: 'spaza_tembisa_1',
    name: 'Tembisa Corner Spaza',
    category: 'spaza',
    description: 'Airtime, data, bread, milk and snacks. Open long hours.',
    products: ['airtime', 'data', 'bread', 'milk', 'snacks', 'cold drinks'],
    icon_url: 'https://picsum.photos/seed/spazaT1/200/200',
    menu: [
      { id: 'st1_1', name: 'Bread', price: 'R18', unit: 'loaf', available: true },
      { id: 'st1_2', name: 'Milk 1L', price: 'R22', unit: 'bottle', available: true },
      { id: 'st1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'st1_4', name: 'Data 1GB', price: 'R49', unit: 'bundle', available: true },
      { id: 'st1_5', name: 'Cold drink', price: 'R14', unit: 'bottle', available: true },
    ],
    location: { lat: -25.9985, lng: 28.2242 },
    default_hours: '05:00 - 23:00',
    status: 'busy',
    status_updated_at: new Date().toISOString(),
    status_message: 'Queue moving. Airtime and data ready.',
    whatsapp_number: '+27 77 707 8080',
    views: 0,
  },
  {
    id: 'food_tembisa_1',
    name: 'Tembisa Kota King',
    category: 'food_stall',
    description: 'Big kotas and gatsbys. Famous in the area.',
    products: ['kota', 'gatsby', 'chips', 'chicken'],
    icon_url: 'https://picsum.photos/seed/foodT1/200/200',
    menu: [
      { id: 'ft1_1', name: 'Kota (quarter)', price: 'R35', unit: 'each', available: true },
      { id: 'ft1_2', name: 'Kota (half)', price: 'R50', unit: 'each', available: true },
      { id: 'ft1_3', name: 'Gatsby (full)', price: 'R95', unit: 'each', available: true },
      { id: 'ft1_4', name: 'Chicken & chips', price: 'R52', unit: 'plate', available: true },
    ],
    location: { lat: -25.9952, lng: 28.2278 },
    default_hours: '08:00 - 20:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Order your kota. We deliver nearby.',
    whatsapp_number: '+27 78 808 9090',
    views: 0,
  },
  {
    id: 'butchery_tembisa_1',
    name: 'Tembisa Butchery',
    category: 'butchery',
    description: 'Chicken, wors and braai meat. Near taxi rank.',
    products: ['chicken', 'boerewors', 'braai', 'steak', 'mince'],
    icon_url: 'https://picsum.photos/seed/butcheryT1/200/200',
    menu: [
      { id: 'bt1_1', name: 'Chicken 1kg', price: 'R80', unit: 'pack', available: true },
      { id: 'bt1_2', name: 'Boerewors 1kg', price: 'R85', unit: 'roll', available: true },
      { id: 'bt1_3', name: 'Steak 500g', price: 'R96', unit: 'pack', available: true },
      { id: 'bt1_4', name: 'Mince 1kg', price: 'R75', unit: 'pack', available: true },
    ],
    location: { lat: -26.0012, lng: 28.2205 },
    default_hours: '07:00 - 17:30',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh meat. Order for pickup.',
    whatsapp_number: '+27 79 909 0100',
    views: 0,
  },
  // --- Katlehong / East Rand ---
  {
    id: 'spaza_katlehong_1',
    name: 'Katlehong Spaza',
    category: 'spaza',
    description: 'Bread, milk, airtime, maize meal and cold drinks.',
    products: ['bread', 'milk', 'airtime', 'maize meal', 'cold drinks', 'eggs'],
    icon_url: 'https://picsum.photos/seed/spazaK1/200/200',
    menu: [
      { id: 'sk1_1', name: 'Bread', price: 'R17', unit: 'loaf', available: true },
      { id: 'sk1_2', name: 'Milk 1L', price: 'R21', unit: 'bottle', available: true },
      { id: 'sk1_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sk1_4', name: 'Maize meal 2.5kg', price: 'R41', unit: 'bag', available: true },
      { id: 'sk1_5', name: 'Eggs (6)', price: 'R27', unit: 'tray', available: true },
    ],
    location: { lat: -26.3325, lng: 28.1482 },
    default_hours: '05:30 - 21:30',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Stock available. Come through.',
    whatsapp_number: '+27 81 010 1111',
    views: 0,
  },
  {
    id: 'food_katlehong_1',
    name: 'Katlehong Braai Spot',
    category: 'food_stall',
    description: 'Braai meat, pap and wors rolls. Quick service.',
    products: ['braai', 'pap', 'wors', 'chicken', 'roll'],
    icon_url: 'https://picsum.photos/seed/foodK1/200/200',
    menu: [
      { id: 'fk1_1', name: 'Wors roll', price: 'R24', unit: 'each', available: true },
      { id: 'fk1_2', name: 'Pap & gravy', price: 'R20', unit: 'plate', available: true },
      { id: 'fk1_3', name: 'Chicken & pap', price: 'R52', unit: 'plate', available: true },
      { id: 'fk1_4', name: 'Braai pack', price: 'R70', unit: 'pack', available: true },
    ],
    location: { lat: -26.3352, lng: 28.1510 },
    default_hours: '11:00 - 21:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Braai ready. Order ahead.',
    whatsapp_number: '+27 82 111 2222',
    views: 0,
  },
  {
    id: 'butchery_katlehong_1',
    name: 'East Rand Meat',
    category: 'butchery',
    description: 'Braai meat and chicken. Fair prices.',
    products: ['chicken', 'braai', 'boerewors', 'steak', 'chops'],
    icon_url: 'https://picsum.photos/seed/butcheryK1/200/200',
    menu: [
      { id: 'bk1_1', name: 'Chicken 1kg', price: 'R78', unit: 'pack', available: true },
      { id: 'bk1_2', name: 'Boerewors', price: 'R83', unit: 'roll', available: true },
      { id: 'bk1_3', name: 'Steak 500g', price: 'R99', unit: 'pack', available: true },
      { id: 'bk1_4', name: 'Lamb chops', price: 'R122', unit: 'pack', available: true },
    ],
    location: { lat: -26.3298, lng: 28.1455 },
    default_hours: '07:00 - 18:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh meat. Order and collect.',
    whatsapp_number: '+27 83 212 3232',
    views: 0,
  },
  // --- More around Centurion / Pretoria (extra density) ---
  {
    id: 'spaza_centurion_2',
    name: 'Laezah Spaza',
    category: 'spaza',
    description: 'Airtime, bread, milk, soap and candles. We never run out.',
    products: ['airtime', 'bread', 'milk', 'soap', 'candles', 'matches'],
    icon_url: 'https://picsum.photos/seed/spazaC2/200/200',
    menu: [
      { id: 'sc2_1', name: 'Bread', price: 'R18', unit: 'loaf', available: true },
      { id: 'sc2_2', name: 'Milk 1L', price: 'R21', unit: 'bottle', available: true },
      { id: 'sc2_3', name: 'Airtime', price: 'R5', unit: 'min', available: true },
      { id: 'sc2_4', name: 'Candles (6)', price: 'R15', unit: 'pack', available: true },
      { id: 'sc2_5', name: 'Sunlight soap', price: 'R17', unit: 'bar', available: true },
    ],
    location: { lat: -25.9310, lng: 28.0205 },
    default_hours: '06:00 - 19:30',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Open. Basics in stock.',
    whatsapp_number: '+27 84 323 4343',
    views: 0,
  },
  {
    id: 'food_centurion_2',
    name: 'Vetkoek & Tea',
    category: 'food_stall',
    description: 'Vetkoek, mince, polony and tea. Breakfast and lunch.',
    products: ['vetkoek', 'mince', 'polony', 'tea', 'bread'],
    icon_url: 'https://picsum.photos/seed/foodC2/200/200',
    menu: [
      { id: 'fc2_1', name: 'Vetkoek (2)', price: 'R18', unit: 'serving', available: true },
      { id: 'fc2_2', name: 'Vetkoek & mince', price: 'R35', unit: 'serving', available: true },
      { id: 'fc2_3', name: 'Tea', price: 'R8', unit: 'cup', available: true },
      { id: 'fc2_4', name: 'Polony vetkoek', price: 'R22', unit: 'serving', available: true },
    ],
    location: { lat: -25.9412, lng: 28.0085 },
    default_hours: '07:00 - 15:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Fresh vetkoek from 7am.',
    whatsapp_number: '+27 85 434 5454',
    views: 0,
  },
  {
    id: 'butchery_centurion_2',
    name: 'Pretoria North Meat',
    category: 'butchery',
    description: 'Chicken, wors and braai packs. Weekend specials.',
    products: ['chicken', 'boerewors', 'braai', 'chops', 'ribs'],
    icon_url: 'https://picsum.photos/seed/butcheryC2/200/200',
    menu: [
      { id: 'bc2_1', name: 'Chicken 1kg', price: 'R81', unit: 'pack', available: true },
      { id: 'bc2_2', name: 'Boerewors', price: 'R84', unit: 'roll', available: true },
      { id: 'bc2_3', name: 'Pork ribs', price: 'R108', unit: 'kg', available: true },
      { id: 'bc2_4', name: 'Mixed braai pack', price: 'R210', unit: 'pack', available: true },
    ],
    location: { lat: -25.9285, lng: 28.0222 },
    default_hours: '07:30 - 17:00',
    status: 'open',
    status_updated_at: new Date().toISOString(),
    status_message: 'Order for Saturday braai.',
    whatsapp_number: '+27 86 545 6565',
    views: 0,
  },
];

// In-memory orders (reservations) – dummy data so dashboard has something to show
const now = new Date();
const today = now.toISOString().slice(0, 10);
let orders = [
  {
    id: 'dummy_order_1',
    vendor_id: 'food_1',
    customer_name: 'Thabo M.',
    customer_phone: '+27 82 111 2222',
    items: [
      { menu_id: 'food_1_1', name: 'Kota', price: 'R35', quantity: 2 },
      { menu_id: 'food_1_4', name: 'Vetkoek (2)', price: 'R20', quantity: 1 },
    ],
    status: 'pending',
    pickup_time: null,
    created_at: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
    notes: 'Extra sauce please',
  },
  {
    id: 'dummy_order_2',
    vendor_id: 'spaza_1',
    customer_name: 'Nomsa K.',
    customer_phone: '+27 83 333 4444',
    items: [
      { menu_id: 'spaza_1_1', name: 'White bread', price: 'R18', quantity: 2 },
      { menu_id: 'spaza_1_2', name: 'Full cream milk 1L', price: 'R22', quantity: 1 },
      { menu_id: 'spaza_1_4', name: 'Cold drink 500ml', price: 'R15', quantity: 2 },
    ],
    status: 'confirmed',
    pickup_time: `${today} 12:30`,
    created_at: new Date(now.getTime() - 45 * 60 * 1000).toISOString(),
    notes: '',
  },
  {
    id: 'dummy_order_3',
    vendor_id: 'butchery_1',
    customer_name: 'Sipho J.',
    customer_phone: '+27 84 555 6666',
    items: [
      { menu_id: 'butchery_1_1', name: 'Chicken pack (1kg)', price: 'R80', quantity: 1 },
      { menu_id: 'butchery_1_2', name: 'Boerewors', price: 'R60', quantity: 2 },
    ],
    status: 'ready_for_pickup',
    pickup_time: `${today} 14:00`,
    created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    notes: '',
  },
  {
    id: 'dummy_order_4',
    vendor_id: 'food_1',
    customer_name: 'Lerato P.',
    customer_phone: '',
    items: [
      { menu_id: 'food_1_2', name: 'Pap & stew', price: 'R25', quantity: 3 },
    ],
    status: 'completed',
    pickup_time: null,
    created_at: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    notes: '',
  },
  {
    id: 'dummy_order_5',
    vendor_id: 'spaza_2',
    customer_name: 'Bongani T.',
    customer_phone: '+27 85 777 8888',
    items: [
      { menu_id: 'spaza_2_3', name: 'Data bundle 1GB', price: 'R49', quantity: 1 },
      { menu_id: 'spaza_2_2', name: 'Cold drink 440ml', price: 'R14', quantity: 2 },
    ],
    status: 'pending',
    pickup_time: null,
    created_at: new Date(now.getTime() - 5 * 60 * 1000).toISOString(),
    notes: 'Need data loaded on my number',
  },
];

const STATUS_WEIGHT = {
  open: 5,
  busy: 4,
  closingSoon: 3,
  soldOut: 2,
  closed: 1,
};

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Health check
app.get('/', (_req, res) => {
  res.json({ ok: true, name: 'NearMe Kasi API' });
});

// Get vendors, sorted by distance and status weight
app.get('/vendors', (req, res) => {
  const { lat, lng, category, status, product } = req.query;

  let userLat = parseFloat(lat);
  let userLng = parseFloat(lng);

  // Default demo coordinates: Centurion / Pretoria area
  if (Number.isNaN(userLat) || Number.isNaN(userLng)) {
    userLat = -25.936628;
    userLng = 28.013256;
  }

  let filtered = vendors.map((v) => {
    const distanceKm = haversineDistanceKm(
      userLat,
      userLng,
      v.location.lat,
      v.location.lng,
    );
    return { ...v, distanceKm };
  });

  if (category) {
    filtered = filtered.filter((v) => v.category === category);
  }

  if (status) {
    filtered = filtered.filter((v) => v.status === status);
  }

  // Filter by product search: match against products array or description
  if (product && String(product).trim()) {
    const term = String(product).trim().toLowerCase();
    filtered = filtered.filter((v) => {
      const products = v.products || [];
      const matchProduct = products.some((p) => p.toLowerCase().includes(term));
      const matchDesc = (v.description || '').toLowerCase().includes(term);
      return matchProduct || matchDesc;
    });
  }

  filtered.sort((a, b) => {
    const distanceBucketA = Math.floor(a.distanceKm * 2);
    const distanceBucketB = Math.floor(b.distanceKm * 2);

    if (distanceBucketA !== distanceBucketB) {
      return distanceBucketA - distanceBucketB;
    }

    const weightA = STATUS_WEIGHT[a.status] || 0;
    const weightB = STATUS_WEIGHT[b.status] || 0;
    return weightB - weightA;
  });

  res.json(filtered);
});

// Get a single vendor and increment views
app.get('/vendors/:id', (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }
  vendor.views += 1;
  return res.json(vendor);
});

// Update vendor status (for vendor dashboard)
app.patch('/vendors/:id/status', (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }

  const { status, status_message } = req.body;
  if (status && !Object.prototype.hasOwnProperty.call(STATUS_WEIGHT, status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  if (status) {
    vendor.status = status;
    vendor.status_updated_at = new Date().toISOString();
  }
  if (typeof status_message === 'string') {
    vendor.status_message = status_message;
  }

  return res.json(vendor);
});

// Update vendor profile (including icon_url and menu)
app.patch('/vendors/:id/profile', (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }

  const {
    name,
    category,
    description,
    default_hours,
    whatsapp_number,
    location,
    icon_url,
    menu,
  } = req.body;

  if (name !== undefined) vendor.name = name;
  if (category !== undefined) vendor.category = category;
  if (description !== undefined) vendor.description = description;
  if (default_hours !== undefined) vendor.default_hours = default_hours;
  if (whatsapp_number !== undefined) vendor.whatsapp_number = whatsapp_number;
  if (location && typeof location.lat === 'number' && typeof location.lng === 'number') {
    vendor.location = { lat: location.lat, lng: location.lng };
  }
  if (icon_url !== undefined) vendor.icon_url = typeof icon_url === 'string' ? icon_url : '';

  if (Array.isArray(menu)) {
    vendor.menu = menu
      .filter((item) => item && typeof item.name === 'string')
      .map((item) => ({
        id: item.id || generateId(),
        name: String(item.name),
        price: item.price != null ? String(item.price) : 'R0',
        unit: typeof item.unit === 'string' ? item.unit : undefined,
        image_url: typeof item.image_url === 'string' ? item.image_url : undefined,
        available: item.available !== false,
      }));
  }

  return res.json(vendor);
});

// Create order (reservation)
app.post('/orders', (req, res) => {
  const { vendor_id, customer_name, customer_phone, items, notes } = req.body;

  if (!vendor_id || !customer_name) {
    return res.status(400).json({ error: 'vendor_id and customer_name are required' });
  }

  const vendor = vendors.find((v) => v.id === vendor_id);
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found' });
  }

  const validItems = Array.isArray(items)
    ? items
        .filter((i) => i && i.menu_id && i.name && Number(i.quantity) > 0)
        .map((i) => ({
          menu_id: i.menu_id,
          name: String(i.name),
          price: i.price != null ? String(i.price) : 'R0',
          quantity: Number(i.quantity) || 1,
        }))
    : [];

  const order = {
    id: generateId(),
    vendor_id,
    customer_name: String(customer_name),
    customer_phone: customer_phone != null ? String(customer_phone) : '',
    items: validItems,
    status: 'pending',
    pickup_time: null,
    created_at: new Date().toISOString(),
    notes: notes != null ? String(notes) : '',
  };

  orders.push(order);
  return res.status(201).json(order);
});

// List orders for a vendor
app.get('/orders', (req, res) => {
  const { vendor_id, status } = req.query;

  let list = orders;
  if (vendor_id) {
    list = list.filter((o) => o.vendor_id === vendor_id);
  }
  if (status) {
    list = list.filter((o) => o.status === status);
  }
  list = [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return res.json(list);
});

// Update order (vendor: confirm, ready, pickup time)
app.patch('/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const { status, pickup_time } = req.body;
  const validStatuses = ['pending', 'confirmed', 'ready_for_pickup', 'completed', 'cancelled'];

  if (status && validStatuses.includes(status)) {
    order.status = status;
  }
  if (pickup_time !== undefined) {
    order.pickup_time = pickup_time === null || pickup_time === '' ? null : String(pickup_time);
  }

  return res.json(order);
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`NearMe Kasi API listening on port ${PORT}`);
});

