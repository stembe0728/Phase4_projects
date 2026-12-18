import { useMemo, useState } from 'react'
import { ArrowRight, Bike, Check, ChevronLeft, ChevronRight, Clock3, Flame, Heart, Leaf, Minus, Plus, Search, ShoppingBag, Sparkles, Star } from 'lucide-react'

const foodItems = [
  { id: 1, name: 'Creamy Veggie Bowl', restaurant: 'Green Fork', type: 'Veg', price: 189, rating: 4.8, time: '20 min', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller' },
  { id: 2, name: 'Smoky Chicken Bowl', restaurant: 'The Urban Tandoor', type: 'Non-Veg', price: 249, rating: 4.7, time: '25 min', image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85', tag: 'Popular' },
  { id: 3, name: 'Classic Margherita', restaurant: 'La Pino Kitchen', type: 'Veg', price: 219, rating: 4.6, time: '30 min', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85', tag: '20% off' },
  { id: 4, name: 'Crunchy Fish Tacos', restaurant: 'Coastal Club', type: 'Non-Veg', price: 279, rating: 4.9, time: '28 min', image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=85', tag: 'Chef pick' },
  { id: 5, name: 'Paneer Tikka Feast', restaurant: 'Bowl & Soul', type: 'Veg', price: 229, rating: 4.7, time: '22 min', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller' },
  { id: 6, name: 'Classic Grilled Burger', restaurant: 'Burger District', type: 'Non-Veg', price: 199, rating: 4.5, time: '18 min', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85', tag: 'Quick bite' },
]

const featured = [
  { label: 'WEEKEND SPECIAL', title: 'Good food,\ngreat mood.', copy: 'Fresh flavours made for every craving.', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=90', className: 'feature-warm' },
  { label: 'FRESH & FEEL-GOOD', title: 'Bright bowls,\nbold flavours.', copy: 'Wholesome plates, delivered fresh.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=90', className: 'feature-green' },
  { label: 'COMFORT FAVOURITES', title: 'Your favourites,\non repeat.', copy: 'Hot, cheesy and at your door.', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1600&q=90', className: 'feature-red' },
]

function Home({ selectedCategory, onCategoryChange }) {
  const [slide, setSlide] = useState(0)
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState({})
  const [favorites, setFavorites] = useState([])

  const visibleFoods = useMemo(() => foodItems.filter((item) => {
    const categoryMatches = selectedCategory === 'All' || item.type === selectedCategory
    const searchMatches = `${item.name} ${item.restaurant}`.toLowerCase().includes(query.toLowerCase())
    return categoryMatches && searchMatches
  }), [query, selectedCategory])

  const cartItems = Object.entries(cart)
    .map(([id, quantity]) => ({ ...foodItems.find((item) => item.id === Number(id)), quantity }))
    .filter((item) => item.quantity > 0)
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)

  const updateCart = (id, amount) => {
    setCart((current) => ({ ...current, [id]: Math.max(0, (current[id] || 0) + amount) }))
  }

  const toggleFavorite = (id) => {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  return (
    <main className="marketplace-layout">
      <section className="marketplace-main">
        <div className="welcome-row">
          <div>
            <p className="section-kicker"><Sparkles size={14} /> CURATED FOR YOU</p>
            <h1>What are you craving?</h1>
          </div>
          <label className="food-search">
            <Search size={18} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes or restaurants" aria-label="Search dishes" />
          </label>
        </div>

        <section className={`feature-carousel ${featured[slide].className}`} aria-label="Featured offers">
          <img src={featured[slide].image} alt="A table filled with freshly prepared food" />
          <div className="feature-overlay" />
          <div className="feature-content" key={slide}>
            <p>{featured[slide].label}</p>
            <h2>{featured[slide].title.split('\n').map((line) => <span key={line}>{line}</span>)}</h2>
            <span className="feature-copy">{featured[slide].copy}</span>
            <button className="feature-button" type="button" onClick={() => document.querySelector('#popular-food')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore menu <ArrowRight size={16} />
            </button>
          </div>
          <div className="carousel-controls">
            <button type="button" onClick={() => setSlide((slide + featured.length - 1) % featured.length)} aria-label="Previous offer"><ChevronLeft size={18} /></button>
            <span>{String(slide + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}</span>
            <button type="button" onClick={() => setSlide((slide + 1) % featured.length)} aria-label="Next offer"><ChevronRight size={18} /></button>
          </div>
        </section>

        <section id="popular-food" className="food-section">
          <div className="food-heading-row">
            <div>
              <p className="section-kicker"><Flame size={14} /> PICK YOUR PLATE</p>
              <h2>Popular near you</h2>
            </div>
            <div className="category-pills" aria-label="Food category filters">
              {['All', 'Veg', 'Non-Veg'].map((item) => (
                <button className={selectedCategory === item ? 'active' : ''} type="button" key={item} onClick={() => onCategoryChange(item)}>
                  {item === 'Veg' && <Leaf size={14} />}{item}
                </button>
              ))}
            </div>
          </div>

          <div className="row g-3 food-grid">
            {visibleFoods.map((food, index) => (
              <div className="col-12 col-sm-6 col-xl-4" key={food.id} style={{ '--item-index': index }}>
                <article className="food-card">
                  <div className="food-image-wrap">
                    <img src={food.image} alt={food.name} />
                    <span className="food-tag">{food.tag}</span>
                    <button className={`favorite-button ${favorites.includes(food.id) ? 'active' : ''}`} type="button" onClick={() => toggleFavorite(food.id)} aria-label={`Favorite ${food.name}`}>
                      <Heart size={17} fill={favorites.includes(food.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="food-card-body">
                    <div className="food-card-title-row">
                      <div>
                        <span className={`type-dot ${food.type.toLowerCase()}`} aria-label={food.type} />
                        <h3>{food.name}</h3>
                        <p>{food.restaurant}</p>
                      </div>
                      <span className="rating"><Star size={12} fill="currentColor" /> {food.rating}</span>
                    </div>
                    <div className="food-meta"><Clock3 size={14} /> {food.time} <span>•</span> 1.8 km</div>
                    <div className="food-card-footer">
                      <strong>₹{food.price}</strong>
                      {cart[food.id] ? (
                        <div className="quantity-control">
                          <button type="button" onClick={() => updateCart(food.id, -1)} aria-label={`Remove one ${food.name}`}><Minus size={14} /></button>
                          <span>{cart[food.id]}</span>
                          <button type="button" onClick={() => updateCart(food.id, 1)} aria-label={`Add one ${food.name}`}><Plus size={14} /></button>
                        </div>
                      ) : (
                        <button className="add-button" type="button" onClick={() => updateCart(food.id, 1)}>Add <Plus size={14} /></button>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
          {!visibleFoods.length && <div className="empty-state"><Search size={28} /><h3>No dishes found</h3><p>Try another search or food category.</p></div>}
        </section>
      </section>

      <aside className="order-rail" aria-label="Your order">
        <div className="order-heading"><ShoppingBag size={20} /><div><h2>Your order</h2><p>{cartItems.length ? `${cartItems.length} delicious choices` : 'A little something for later'}</p></div></div>
        {cartItems.length ? (
          <div className="cart-list">
            {cartItems.map((item) => <div className="cart-item" key={item.id}><img src={item.image} alt="" /><div><h3>{item.name}</h3><span>₹{item.price} × {item.quantity}</span></div><strong>₹{item.price * item.quantity}</strong></div>)}
          </div>
        ) : (
          <div className="empty-cart"><div><ShoppingBag size={28} /></div><h3>Your bag is hungry</h3><p>Add something delicious from the menu.</p></div>
        )}

        <div className="bill-section">
          <div><span>Subtotal</span><strong>₹{subtotal}</strong></div>
          <div><span>Delivery</span><strong className={subtotal ? '' : 'muted'}>{subtotal ? '₹29' : '—'}</strong></div>
          <div className="bill-total"><span>Total</span><strong>₹{subtotal ? subtotal + 29 : 0}</strong></div>
        </div>
        <button className="checkout-button" type="button" disabled={!subtotal}>Checkout <ArrowRight size={17} /></button>
        <p className="delivery-note"><Bike size={16} /> Free delivery on orders above ₹499</p>

        <div className="why-us">
          <p className="section-kicker">WHY ORDER HERE</p>
          <div><span><Check size={14} /></span><p><strong>Handpicked kitchens</strong><small>Quality checked, always</small></p></div>
          <div><span><Bike size={14} /></span><p><strong>Fast delivery</strong><small>At your door in 30 minutes</small></p></div>
          <div><span><Leaf size={14} /></span><p><strong>Fresh ingredients</strong><small>Prepared after you order</small></p></div>
        </div>
      </aside>
    </main>
  )
}

export default Home
