export const categories = [
  { 
    name: 'Home cleaning', 
    icon: '🧹', 
    keywords: ['cleaning', 'deep clean', 'housekeeping'],
    imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Coconut climbing', 
    icon: '🌴', 
    keywords: ['coconut', 'harvesting', 'tree cleaning'],
    imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Electricians', 
    icon: '⚡', 
    keywords: ['electrician', 'wiring', 'repair'],
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Plumbers', 
    icon: '🔧', 
    keywords: ['plumber', 'pipes', 'water'],
    imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Farming workers', 
    icon: '🌾', 
    keywords: ['farm', 'field', 'agriculture'],
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Grinding / milling', 
    icon: '⚙️', 
    keywords: ['grinding', 'milling', 'flour'],
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80' 
  },
  // { 
  //   name: 'Carpentry', 
  //   icon: '🪚', 
  //   keywords: ['carpenter', 'wood', 'furniture'],
  //   imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80' 
  // },
  { 
    name: 'Tree cutting', 
    icon: '🪵', 
    keywords: ['tree', 'wood cutting', 'cutting'],
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Painting', 
    icon: '🖌️', 
    keywords: ['painter', 'painting', 'walls'],
    imageUrl: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Welding', 
    icon: '🔥', 
    keywords: ['welder', 'metalwork', 'welding'],
    imageUrl: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Vehicle repair', 
    icon: '🛵', 
    keywords: ['vehicle', 'bike', 'mechanic'],
    imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Garden workers', 
    icon: '🌱', 
    keywords: ['garden', 'grass', 'landscaping'],
    imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80' 
  },
  { 
    name: 'Other services', 
    icon: '🧰', 
    keywords: ['helper', 'loading', 'delivery'],
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80' 
  },
];
export const providers = [
  { id: 'abdul-rahman', name: 'Abdul Rahman', specialty: 'Coconut tree climber', category: 'Coconut climbing', location: 'Kottayam, Kerala', experience: '8 years', image: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80', phone: '+919876543210', tags: ['Harvesting', 'Tree cleaning'], available: true, rating: '4.9', reviews: '24 reviews', description: 'Careful and experienced climber for coconut harvesting and tree maintenance.' },
  { id: 'anitha-thomas', name: 'Anitha Thomas', specialty: 'Home cleaning specialist', category: 'Home cleaning', location: 'Changanassery, Kerala', experience: '5 years', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80', phone: '+919876543211', tags: ['Deep cleaning', 'Housekeeping'], available: true, rating: '4.8', reviews: '18 reviews', description: 'Friendly home cleaning for apartments, houses and move-in days.' },
  { id: 'suresh-kumar', name: 'Suresh Kumar', specialty: 'Electrician & appliance repair', category: 'Electricians', location: 'Kumarakom, Kerala', experience: '11 years', image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80', phone: '+919876543212', tags: ['Wiring', 'AC repair'], available: false, rating: '4.7', reviews: '31 reviews', description: 'Residential wiring, appliance repair and quick electrical troubleshooting.' },
  { id: 'rajesh-nair', name: 'Rajesh Nair', specialty: 'Farm and field worker', category: 'Farming workers', location: 'Kottayam, Kerala', experience: '9 years', image: 'https://images.unsplash.com/photo-1595846519845-68e298c2edd8?auto=format&fit=crop&w=800&q=80', phone: '+919876543213', tags: ['Field work', 'Harvesting'], available: true, rating: '4.8', reviews: '12 reviews', description: 'Experienced in seasonal field work, harvesting and farm maintenance.' },
]
export const locations = ['All locations', 'Kottayam', 'Changanassery', 'Kumarakom']
export const services = [
  { slug: 'home-cleaning', name: 'Home Cleaning', category: 'Home cleaning', description: 'Find reliable help for regular housekeeping, deep cleans and move-in cleaning.', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80', keywords: ['deep cleaning', 'housekeeping'] },
  { slug: 'deep-cleaning', name: 'Deep Cleaning', category: 'Home cleaning', description: 'Thorough home cleaning for kitchens, bathrooms and hard-to-reach spaces.', image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80', keywords: ['home cleaning', 'bathroom'] },
  { slug: 'electrician', name: 'Electricians', category: 'Electricians', description: 'Get help with home wiring, electrical faults, fittings and appliance repairs.', image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80', keywords: ['wiring', 'repair'] },
  { slug: 'plumbing', name: 'Plumbers', category: 'Plumbers', description: 'Find local plumbers for pipe repairs, fittings, leaks and everyday maintenance.', image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80', keywords: ['pipes', 'leak', 'repair'] },
  { slug: 'coconut-climbing', name: 'Coconut Tree Climbing', category: 'Coconut climbing', description: 'Find experienced local climbers for coconut harvesting, tree cleaning and regular maintenance.', image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80', keywords: ['harvesting', 'tree cleaning'] },
  { slug: 'farming-workers', name: 'Farming Workers', category: 'Farming workers', description: 'Connect with field workers for harvesting, planting and seasonal farm work.', image: 'https://images.unsplash.com/photo-1595846519845-68e298c2edd8?auto=format&fit=crop&w=900&q=80', keywords: ['field work', 'agriculture'] },
  { slug: 'garden-maintenance', name: 'Garden Maintenance', category: 'Garden workers', description: 'Find help for grass cutting, garden cleanups, pruning and outdoor maintenance.', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80', keywords: ['grass cutting', 'gardening'] },
  { slug: 'tree-cutting', name: 'Tree Cutting', category: 'Tree cutting', description: 'Contact local workers for careful tree cutting and wood preparation.', image: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80', keywords: ['wood cutting', 'outdoor'] },
  { slug: 'carpentry', name: 'Carpentry', category: 'Carpentry', description: 'Find skilled carpenters for furniture repair, fittings and custom woodwork.', image: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=80', keywords: ['woodwork', 'furniture'] },
  { slug: 'painting', name: 'Painting', category: 'Painting', description: 'Connect with local painters for rooms, homes and small property projects.', image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80', keywords: ['wall painting', 'home'] },
  { slug: 'welding', name: 'Welding', category: 'Welding', description: 'Find welders for gates, repairs and practical metalwork around your property.', image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=80', keywords: ['metalwork', 'repair'] },
  { slug: 'grinding-milling', name: 'Grinding / Milling', category: 'Grinding / milling', description: 'Locate nearby flour milling and grinding services for household needs.', image: 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=900&q=80', keywords: ['flour', 'grinding machine'] },
  { slug: 'ac-repair', name: 'AC Repair', category: 'Electricians', description: 'Find local technicians for air conditioner servicing and repair.', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80', keywords: ['air conditioning', 'appliance repair'] },
  { slug: 'vehicle-repair', name: 'Vehicle Repair', category: 'Vehicle repair', description: 'Connect with local mechanics for two-wheeler and everyday vehicle repairs.', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80', keywords: ['bike mechanic', 'vehicle'] },
  { slug: 'house-shifting', name: 'House Shifting', category: 'Other services', description: 'Find helpers for loading, unloading and moving household items nearby.', image: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80', keywords: ['moving', 'loading', 'helpers'] },
  { slug: 'construction-helpers', name: 'Construction Helpers', category: 'Other services', description: 'Find practical on-site assistance for construction and daily wage work.', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80', keywords: ['construction', 'daily wage'] },
]
