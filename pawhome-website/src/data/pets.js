export const pets = [
  { id: 'biscuit', img: '/images/adopt-dog1.jpg', name: 'Biscuit', type: 'Dog', breed: 'Mixed Breed', age: '2 years', tag: 'Good with kids' },
  { id: 'milo', img: '/images/adopt-dog2.jpg', name: 'Milo', type: 'Dog', breed: 'Labrador Mix', age: '1 year', tag: 'Very playful' },
  { id: 'luna', img: '/images/adopt-cat1.jpg', name: 'Luna', type: 'Cat', breed: 'Domestic Shorthair', age: '8 months', tag: 'Calm & cuddly' },
  { id: 'oliver', img: '/images/adopt-cat2.jpg', name: 'Oliver', type: 'Cat', breed: 'Tabby', age: '3 years', tag: 'Litter trained' },
]

export const getPet = (id) => pets.find((p) => p.id === id)
