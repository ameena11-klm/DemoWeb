import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Search, Heart, UserRound, ShoppingBag, Menu, X, Sparkles, Ruler, Shirt, Palette, CalendarDays, MessageCircle, ChevronRight, Camera, Upload, Plus, Trash2, Minus, ArrowRight, PackageCheck } from 'lucide-react'
import { products } from './data/products'
import { categories, styleCards } from './data/categories'
import './App.css'

const money = value => `₹${value.toLocaleString('en-IN')}`
const fallbackImage = 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=85'

async function requestGemini(path, body) {
  const response = await fetch(`/api/gemini/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Gemini request failed. Please try again.')
  return result
}

function useStoredList(key) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] }
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, setValue]
}

function FeatureShell({ title, text, children }) {
  return <div className="feature-shell"><div className="feature-heading"><span className="eyebrow">FITFUSION AI</span><h2>{title}</h2><p>{text}</p></div>{children}</div>
}

function Cart({ cart, setCart }) {
  const update = (index, delta) => setCart(items => items.map((item,i) => i === index ? {...item,qty:Math.max(1,item.qty+delta)} : item))
  const remove = index => setCart(items => items.filter((_,i) => i !== index))
  const subtotal = cart.reduce((sum,item) => sum + item.price*item.qty,0)
  return <main className="commerce-page"><div className="commerce-heading"><span className="eyebrow">YOUR SELECTION</span><h1>Shopping bag</h1></div>{cart.length ? <div className="cart-layout"><div className="cart-items">{cart.map((item,index)=><div className="cart-item" key={`${item.id}-${item.size}-${item.color}-${index}`}><img src={item.image} alt={item.name}/><div className="cart-info"><span>{item.category}</span><h3>{item.name}</h3><p>{item.color} · Size {item.size}</p><div className="qty-control"><button onClick={()=>update(index,-1)}><Minus/></button><b>{item.qty}</b><button onClick={()=>update(index,1)}><Plus/></button></div></div><div className="cart-side"><strong>{money(item.price*item.qty)}</strong><button onClick={()=>remove(index)}>Remove</button></div></div>)}</div><aside className="order-summary"><h3>Order summary</h3><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Shipping</span><b>{subtotal >= 2999 ? 'Complimentary':'₹149'}</b></div><hr/><div className="summary-total"><span>Total</span><b>{money(subtotal + (subtotal >= 2999 ? 0 : 149))}</b></div><button className="primary" onClick={()=>alert('Demo checkout — payment integration will be added later.')}>Proceed to checkout</button></aside></div> : <div className="empty-commerce"><ShoppingBag/><h2>Your bag is empty</h2><p>Discover pieces made for every version of you.</p><Link className="primary" to="/shop">Explore the collection</Link></div>}</main>
}

function Wishlist({ wishlist, toggleWishlist, addToCart }) {
  const selected = products.filter(p => wishlist.includes(p.id))
  return <main className="commerce-page"><div className="commerce-heading"><span className="eyebrow">SAVED FOR LATER</span><h1>Wishlist</h1></div>{selected.length ? <div className="product-grid">{selected.map(p=><ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div> : <div className="empty-commerce"><Heart/><h2>Your wishlist is empty</h2><p>Save pieces you love and return when you are ready.</p><Link className="primary" to="/shop">Discover styles</Link></div>}</main>
}

function Tracking() {
  const [orderId,setOrderId] = useState('')
  const [tracked,setTracked] = useState(false)
  const submit=e=>{e.preventDefault(); if(orderId.trim()) setTracked(true)}
  const steps=['Order placed','Confirmed','Packed','Shipped','Out for delivery','Delivered']
  return <main className="tracking-page"><div className="tracking-heading"><span className="eyebrow">CUSTOMER CARE</span><h1>Track your order</h1><p>Enter an order ID to preview the demo tracking experience.</p></div><form className="tracking-form" onSubmit={submit}><input value={orderId} onChange={e=>setOrderId(e.target.value)} placeholder="Order ID, e.g. SC10482"/><button className="primary">Track order</button></form>{tracked && <div className="tracking-result"><div className="tracking-status"><div><span>DEMO ORDER</span><h2>Out for delivery</h2><p>Expected today by 8:00 PM</p></div><PackageCheck size={42}/></div><div className="timeline">{steps.map((step,i)=><div className={i<5?'done':i===4?'current':'future'} key={step}><div className="timeline-dot"/><b>{step}</b><span>{i===0?'28 Nov, 10:32 AM':i===1?'28 Nov, 11:10 AM':i===2?'28 Nov, 4:45 PM':i===3?'29 Nov, 8:20 AM':i===4?'Today, 9:15 AM':'Pending'}</span></div>)}</div><div className="tracking-details"><div><span>Order</span><b>{orderId.toUpper?orderId.toUpperCase():orderId}</b></div><div><span>Courier</span><b>Style Express</b></div><div><span>Deliver to</span><b>Jaipur, Rajasthan</b></div></div></div>}</main>
}

function Account() {
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem('stylecenter-account') === 'true')
  const [email, setEmail] = useState('')

  const signIn = event => {
    event.preventDefault()
    if (!email.trim()) return
    localStorage.setItem('stylecenter-account', 'true')
    setSignedIn(true)
  }

  const signOut = () => {
    localStorage.removeItem('stylecenter-account')
    setSignedIn(false)
  }

  if (signedIn) {
    return (
      <main className="account-page">
        <div className="account-heading"><span className="eyebrow">MY STYLE CENTER</span><h1>Welcome back</h1></div>
        <div className="account-grid">
          <aside className="account-menu"><button className="active">Overview</button><Link to="/orders">Orders</Link><Link to="/wishlist">Wishlist</Link><Link to="/fitfusion">FitFusion profile</Link></aside>
          <section className="account-panel">
            <h2>Account overview</h2>
            <div className="account-cards">
              <Link to="/orders"><PackageCheck/><div><b>Orders</b><span>Track and review purchases</span></div></Link>
              <Link to="/wishlist"><Heart/><div><b>Wishlist</b><span>View saved pieces</span></div></Link>
              <Link to="/tracking"><Ruler/><div><b>Order tracking</b><span>Check shipment status</span></div></Link>
            </div>
            <button className="secondary" onClick={signOut}>Sign out</button>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="account-page account-login">
      <div className="account-heading"><span className="eyebrow">YOUR ACCOUNT</span><h1>Sign in</h1></div>
      <form className="account-form" onSubmit={signIn}>
        <label>Email address<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required/></label>
        <label>Password<input type="password" placeholder="Enter your password" required/></label>
        <button className="primary" type="submit">Sign in</button>
        <p>Demo account - use any valid email and password.</p>
      </form>
    </main>
  )
}

function SupportChat() {
  const [open,setOpen]=useState(false)
  const [messages,setMessages]=useState([{from:'ai',text:'Hi! How can I help with your Style Center order today?' }])
  const [text,setText]=useState('')
  const send=(value)=>{const msg=value||text;if(!msg.trim())return;setMessages(v=>[...v,{from:'user',text:msg},{from:'ai',text:'I can help with that. For order-specific questions, keep your order ID ready.'}]);setText('')}
  return <>{open && <div className="support-panel"><div className="support-head"><div><b>Style Center Support</b><span><i/> Usually replies instantly</span></div><button onClick={()=>setOpen(false)}><X/></button></div><div className="support-messages">{messages.map((m,i)=><div key={i} className={m.from==='user'?'support-message user':'support-message'}>{m.text}</div>)}</div><div className="support-options">{['Track my order','Returns & exchanges','Size assistance','Talk to support'].map(o=><button key={o} onClick={()=>send(o)}>{o}</button>)}</div><form className="support-input" onSubmit={e=>{e.preventDefault();send()}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message"/><button><ArrowRight/></button></form></div>}<button className="floating-chat" onClick={()=>setOpen(v=>!v)} aria-label="Open support chat">{open?<X/>:<MessageCircle/>}</button></>
}

function AppRoutes() {
  const [wishlist,setWishlist]=useStoredList('stylecenter-wishlist')
  const [cart,setCart]=useStoredList('stylecenter-cart')
  const [query,setQuery]=useState('')
  const toggleWishlist=id=>setWishlist(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])
  const addToCart=(product,size='M',color=product.colors[0],qty=1)=>setCart(v=>{
    const found=v.findIndex(i=>i.id===product.id&&i.size===size&&i.color===color)
    if(found>=0) return v.map((item,i)=>i===found?{...item,qty:item.qty+qty}:item)
    return [...v,{id:product.id,name:product.name,price:product.price,image:product.image,category:product.category,size,color,qty}]
  })
  return <><Header cartCount={cart.reduce((s,i)=>s+i.qty,0)} wishlistCount={wishlist.length} query={query} setQuery={setQuery}/><Routes><Route path="/" element={<Home wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>}/><Route path="/shop" element={<Shop wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>}/><Route path="/product/:id" element={<ProductDetail wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>}/><Route path="/fitfusion" element={<FitFusion/>}/><Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>}/><Route path="/wishlist" element={<Wishlist wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>}/><Route path="/tracking" element={<Tracking/>}/><Route path="/account" element={<Account/>}/><Route path="/orders" element={<Tracking/>}/></Routes><Footer/><SupportChat/></>
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><AppRoutes/></BrowserRouter>
}

function Header({ cartCount, wishlistCount, query, setQuery }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const submitSearch = e => { e.preventDefault(); navigate(`/shop?q=${encodeURIComponent(query)}`); setOpen(false) }
  return (
    <header className="header">
      <div className="announcement">Complimentary shipping across India on orders above ₹2,999</div>
      <div className="nav-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)}><span>STYLE</span><b>CENTER</b></Link>
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/shop?audience=Women" onClick={() => setOpen(false)}>Women</NavLink>
          <NavLink to="/shop?audience=Men" onClick={() => setOpen(false)}>Men</NavLink>
          <NavLink to="/shop?audience=Kids" onClick={() => setOpen(false)}>Kids</NavLink>
          <NavLink to="/shop?audience=Seniors" onClick={() => setOpen(false)}>Seniors</NavLink>
          <NavLink to="/shop" onClick={() => setOpen(false)}>Collections</NavLink>
          <NavLink className="ai-nav" to="/fitfusion" onClick={() => setOpen(false)}><Sparkles size={14}/> FitFusion AI</NavLink>
        </nav>
        <div className="nav-actions">
          <form className="search" onSubmit={submitSearch}>
            <Search size={17}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search" aria-label="Search"/>
          </form>
          <Link className="icon-link" to="/wishlist" aria-label="Wishlist"><Heart size={21}/>{wishlistCount > 0 && <span className="count">{wishlistCount}</span>}</Link>
          <Link className="icon-link" to="/account" aria-label="Account"><UserRound size={21}/></Link>
          <Link className="icon-link" to="/cart" aria-label="Cart"><ShoppingBag size={21}/>{cartCount > 0 && <span className="count">{cartCount}</span>}</Link>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div><div className="brand footer-brand"><span>STYLE</span><b>CENTER</b></div><p>Fashion designed around real people, real lives and every version of you.</p><div className="social"><span>Instagram</span><span>Facebook</span></div></div>
        <div><h4>Discover</h4><Link to="/shop">Women</Link><Link to="/shop">Men</Link><Link to="/shop">Kids</Link><Link to="/shop">Collections</Link></div>
        <div><h4>Help</h4><Link to="/tracking">Track your order</Link><a href="#support">Customer support</a><a href="#faq">FAQs</a><a href="#shipping">Shipping</a><a href="#returns">Returns & exchanges</a></div>
        <div><h4>Join our list</h4><p>New drops, style stories and private offers.</p><form className="newsletter" onSubmit={e => e.preventDefault()}><input placeholder="Email address" type="email"/><button aria-label="Subscribe"><ArrowRight/></button></form></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Style Center</span><span>Privacy · Terms · Accessibility</span></div>
    </footer>
  )
}

function ProductCard({ product, wishlist, toggleWishlist, addToCart }) {
  const navigate = useNavigate()
  const wished = wishlist.includes(product.id)
  return (
    <article className="product-card">
      <div className="product-image" onClick={() => navigate(`/product/${product.id}`)}>
        <img src={product.image} alt={product.name} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImage }}/>
        {product.badge && <span className="badge">{product.badge}</span>}
        <button className={wished ? 'heart wished' : 'heart'} onClick={e => { e.stopPropagation(); toggleWishlist(product.id) }} aria-label="Wishlist"><Heart size={18} fill={wished ? 'currentColor' : 'none'}/></button>
      </div>
      <div className="product-info">
        <div className="product-meta">{product.audience} · {product.category}</div>
        <h3 onClick={() => navigate(`/product/${product.id}`)}>{product.name}</h3>
        <div className="swatches">{product.colors.slice(0, 3).map(c => <span key={c} title={c}/>)}</div>
        <div className="price-row"><strong>{money(product.price)}</strong><span>{product.colors.length} colors</span></div>
        <div className="card-actions"><button className="text-button" onClick={() => navigate(`/product/${product.id}`)}>View product</button><button className="small-add" onClick={() => addToCart(product, product.sizes[0], product.colors[0])}><ShoppingBag size={16}/></button></div>
      </div>
    </article>
  )
}

function Home({ wishlist, toggleWishlist, addToCart }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">THE NEW SEASON</span><h1>Style that fits<br/><em>every you.</em></h1><p>Discover your style, find your fit, and create outfits with FitFusion AI.</p><div className="hero-actions"><Link className="primary" to="/shop">Explore collections</Link><Link className="secondary" to="/fitfusion">Discover FitFusion AI <ArrowRight size={16}/></Link></div></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=90" alt="Fashion campaign"/></div>
        <div className="hero-note"><span>01</span><div><b>Autumn Edit</b><small>Soft tailoring · Rich textures</small></div></div>
      </section>
      <section className="section">
        <div className="section-heading"><div><span className="eyebrow">FIND YOUR EDIT</span><h2>Shop by category</h2></div><Link to="/shop">View all <ChevronRight size={16}/></Link></div>
        <div className="category-grid">{categories.map(c => <Link className="category-card" to={`/shop?audience=${c.audience}`} key={c.name}><img src={c.image} alt={c.name}/><div><h3>{c.name}</h3><p>{c.description}</p><span>Shop now <ArrowRight size={14}/></span></div></Link>)}</div>
      </section>
      <section className="section style-section">
        <div className="section-heading"><div><span className="eyebrow">CURATED FOR YOU</span><h2>Shop by style</h2></div></div>
        <div className="style-grid">{styleCards.map(s => <Link to={`/shop?style=${s.name}`} className="style-card" key={s.name}><img src={s.image} alt={s.name}/><span>{s.name}</span></Link>)}</div>
      </section>
      <section className="section">
        <div className="section-heading"><div><span className="eyebrow">THE STYLE CENTER EDIT</span><h2>Featured pieces</h2></div><Link to="/shop">Shop all <ChevronRight size={16}/></Link></div>
        <div className="product-grid">{products.slice(0, 8).map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div>
      </section>
      <AiIntro/>
      <section className="section trending">
        <div className="trending-copy"><span className="eyebrow">TRENDING NOW</span><h2>The celebration edit</h2><p>Rich textures, considered details and silhouettes made for memorable occasions.</p><Link className="primary" to="/shop?style=Party">Shop occasion wear</Link></div>
        <div className="trending-images"><img src="https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85" alt="Occasion fashion"/><img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85" alt="Modern fashion"/></div>
      </section>
    </>
  )
}

function AiIntro() {
  const features = [
    [Ruler, 'Smart size & fit', 'Find a size suited to your measurements.'],
    [Shirt, 'Virtual try-on', 'Preview an outfit on your own photo.'],
    [Palette, 'Color advisor', 'Discover shades that complement you.'],
    [Sparkles, 'Wardrobe stylist', 'Create looks from clothes you own.'],
    [CalendarDays, 'Outfit calendar', 'Plan and save upcoming looks.'],
    [MessageCircle, 'AI customer support', 'Get shopping and order help anytime.'],
  ]
  return <section className="ai-intro"><div className="ai-heading"><span className="eyebrow"><Sparkles size={14}/> FITFUSION AI</span><h2>Your personal<br/>AI fashion assistant</h2><p>Thoughtful technology that helps you dress with confidence.</p><Link className="lavender-button" to="/fitfusion">Explore FitFusion AI</Link></div><div className="ai-feature-grid">{features.map(([Icon,title,text]) => <div className="ai-feature" key={title}><Icon/><h3>{title}</h3><p>{text}</p></div>)}</div></section>
}

function Shop({ wishlist, toggleWishlist, addToCart }) {
  const params = new URLSearchParams(window.location.search)
  const [audience, setAudience] = useState(params.get('audience') || 'All')
  const [style, setStyle] = useState(params.get('style') || 'All')
  const [category, setCategory] = useState(params.get('category') || 'All')
  const [query, setQuery] = useState(params.get('q') || '')
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(9000)
  const filtered = useMemo(() => {
    let list = products.filter(p =>
      (audience === 'All' || p.audience === audience) &&
      (style === 'All' || p.style === style) &&
      (category === 'All' || p.category === category) &&
      p.price <= maxPrice &&
      (!query || [p.name,p.category,p.audience,p.style,...p.colors].join(' ').toLowerCase().includes(query.toLowerCase()))
    )
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price)
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price)
    if (sort === 'new') list = [...list].reverse()
    return list
  }, [audience, style, category, query, sort, maxPrice])
  const reset = () => { setAudience('All'); setStyle('All'); setCategory('All'); setQuery(''); setMaxPrice(9000) }
  return <main className="shop-page"><aside className="filters"><div className="filter-title"><h2>Filters</h2><button onClick={reset}>Clear</button></div><label>Search<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or style"/></label><FilterGroup title="Audience" options={['All','Women','Men','Kids','Seniors']} value={audience} setValue={setAudience}/><FilterGroup title="Style" options={['All','Traditional','Modern','Professional','Casual','Party','Comfort']} value={style} setValue={setStyle}/><FilterGroup title="Category" options={['All','Traditional','Modern','Professional','Casual','Party','Comfort']} value={category} setValue={setCategory}/><label>Maximum price <b>{money(maxPrice)}</b><input type="range" min="1200" max="9000" step="100" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}/></label></aside><section className="catalog"><div className="catalog-top"><div><span className="eyebrow">THE COLLECTION</span><h1>Shop all</h1></div><select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="new">New arrivals</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div><p className="result-count">{filtered.length} pieces</p>{filtered.length ? <div className="product-grid">{filtered.map(p => <ProductCard key={p.id} product={p} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart}/>)}</div> : <div className="empty"><Search/><h2>No pieces found</h2><p>Try clearing a filter or searching with another term.</p><button className="primary" onClick={reset}>Reset filters</button></div>}</section></main>
}

function FilterGroup({ title, options, value, setValue }) {
  return <div className="filter-group"><h4>{title}</h4>{options.map(option => <label className="check-label" key={option}><input type="radio" name={title} checked={value === option} onChange={() => setValue(option)}/><span>{option}</span></label>)}</div>
}

function ProductDetail({ wishlist, toggleWishlist, addToCart }) {
  const { id } = useParams()
  const product = products.find(p => p.id === id) || products[0]
  const [size, setSize] = useState(product.sizes[0])
  const [color, setColor] = useState(product.colors[0])
  const [qty, setQty] = useState(1)
  const navigate = useNavigate()
  return <main className="detail-page"><div className="detail-gallery"><div className="detail-image"><img src={product.image} alt={product.name}/></div></div><div className="detail-copy"><span className="eyebrow">{product.audience} · {product.category}</span><h1>{product.name}</h1><div className="detail-price">{money(product.price)} <small>Inclusive of all taxes</small></div><p className="detail-description">{product.description}</p><div className="option-block"><div className="option-heading"><b>Color</b><span>{color}</span></div><div className="color-options">{product.colors.map(c => <button key={c} className={color === c ? 'selected' : ''} onClick={() => setColor(c)}>{c}</button>)}</div></div><div className="option-block"><div className="option-heading"><b>Size</b><Link to="/fitfusion">Find my size</Link></div><div className="size-options">{product.sizes.map(s => <button key={s} className={size === s ? 'selected' : ''} onClick={() => setSize(s)}>{s}</button>)}</div></div><div className="quantity-row"><span>Quantity</span><div className="qty-control"><button onClick={() => setQty(q => Math.max(1,q-1))}><Minus/></button><b>{qty}</b><button onClick={() => setQty(q => q+1)}><Plus/></button></div></div><div className="detail-actions"><button className="primary" onClick={() => addToCart(product,size,color,qty)}><ShoppingBag size={18}/> Add to bag</button><button className="secondary" onClick={() => toggleWishlist(product.id)}><Heart size={18}/> {wishlist.includes(product.id) ? 'Saved' : 'Wishlist'}</button></div><button className="try-button" onClick={() => navigate('/fitfusion?tab=tryon')}><Sparkles size={17}/> Preview outfit with FitFusion</button><div className="detail-notes">{product.details.map(d => <div key={d}><PackageCheck size={17}/>{d}</div>)}</div></div></main>
}

function FitFusion() {
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(() => searchParams.get('tab') === 'tryon' ? 'tryon' : 'size')
  const [preview, setPreview] = useState('')
  const [tryOnPhoto, setTryOnPhoto] = useState('')
  const [tryOnProductId, setTryOnProductId] = useState(products[1].id)
  const [tryOnResult, setTryOnResult] = useState('')
  const [tryOnLoading, setTryOnLoading] = useState(false)
  const [tryOnError, setTryOnError] = useState('')
  const [measurements, setMeasurements] = useState({ height:'', weight:'', chest:'', waist:'', hip:'' })
  const [preferredFit, setPreferredFit] = useState('Regular')
  const [sizeResult, setSizeResult] = useState(null)
  const [palette, setPalette] = useState(['#d7c09f','#8c5d55','#3d4a3a','#1d1e20'])
  const [toneLabel, setToneLabel] = useState('Warm medium')
  const [toneResult, setToneResult] = useState('Warm neutrals, olive, rosewood and deep navy may complement your complexion.')
  const [wardrobe, setWardrobe] = useState([
    { name:'Ivory shirt', color:'Ivory' },
    { name:'Black trousers', color:'Black' },
  ])
  const [occasion, setOccasion] = useState('Office')
  const [outfitGenerated, setOutfitGenerated] = useState(false)
  const [events, setEvents] = useState([])
  const [eventName, setEventName] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [messages, setMessages] = useState([{from:'ai',text:'Hello! I can help you find outfits, styles and sizes. What are you looking for today?'}])
  const [chat, setChat] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')
  const tabs = [
    ['size','Smart Size',Ruler],
    ['tryon','Outfit Preview',Shirt],
    ['color','Color Advisor',Palette],
    ['wardrobe','Wardrobe Stylist',Sparkles],
    ['calendar','Outfit Calendar',CalendarDays],
    ['assistant','Shopping Assistant',MessageCircle],
  ]
  const send = async text => {
    const value = text || chat
    if (!value.trim() || chatLoading) return
    setChatError('')
    setChatLoading(true)
    setMessages(m => [...m,{from:'user',text:value}])
    setChat('')
    try {
      const result = await requestGemini('chat', { message: value })
      setMessages(m => [...m,{from:'ai',text:result.reply}])
    } catch (error) {
      setChatError(error.message)
    } finally {
      setChatLoading(false)
    }
  }
  const upload = e => { const file = e.target.files?.[0]; if(file) setPreview(URL.createObjectURL(file)) }
  const uploadTryOnPhoto = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setTryOnError('')
    setTryOnResult('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setTryOnPhoto('')
      setTryOnError('Choose a JPG, PNG, or WebP photo.')
      e.target.value = ''
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setTryOnPhoto('')
      setTryOnError('Choose an image smaller than 8 MB.')
      e.target.value = ''
      return
    }
    try {
      const imageData = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the selected photo.'))
        reader.onerror = () => reject(new Error('Could not read the selected photo.'))
        reader.readAsDataURL(file)
      })
      setTryOnPhoto(imageData)
      setTryOnResult('')
    } catch (error) {
      setTryOnPhoto('')
      setTryOnError(error.message)
    }
  }
  const resetTryOn = () => {
    setTryOnPhoto('')
    setTryOnResult('')
    setTryOnError('')
    const input = document.getElementById('try-photo')
    if (input) input.value = ''
  }
  const generateTryOn = async () => {
    if (!tryOnPhoto || tryOnLoading) return
    setTryOnError('')
    setTryOnResult('')
    setTryOnLoading(true)
    try {
      const result = await requestGemini('try-on', { photo: tryOnPhoto, productId: tryOnProductId })
      setTryOnResult(result.image)
    } catch (error) {
      setTryOnError(error.message)
    } finally {
      setTryOnLoading(false)
    }
  }
  const updateMeasurement = (key, value) => setMeasurements(v => ({ ...v, [key]: value }))

  const findSize = () => {
    const chest = Number(measurements.chest)
    const waist = Number(measurements.waist)
    const hip = Number(measurements.hip)
    const weight = Number(measurements.weight)
    const values = [chest, waist, hip].filter(v => v > 0)

    if (!values.length && !weight) {
      setSizeResult({ size:'Need measurements', fit:preferredFit, text:'Enter at least chest/bust, waist or hip, or weight to calculate a suggested size.' })
      return
    }

    const largest = values.length ? Math.max(...values) : 0
    let sizeIndex
    if (largest) {
      if (largest <= 84) sizeIndex = 0
      else if (largest <= 92) sizeIndex = 1
      else if (largest <= 100) sizeIndex = 2
      else if (largest <= 108) sizeIndex = 3
      else if (largest <= 116) sizeIndex = 4
      else sizeIndex = 5
    } else {
      sizeIndex = weight < 55 ? 0 : weight < 65 ? 1 : weight < 75 ? 2 : weight < 85 ? 3 : weight < 100 ? 4 : 5
    }

    const fitAdjustment = preferredFit === 'Fitted' ? -1 : preferredFit === 'Oversized' || preferredFit === 'Relaxed' ? 1 : 0
    sizeIndex = Math.max(0, Math.min(5, sizeIndex + fitAdjustment))
    const sizes = ['XS','S','M','L','XL','XXL']
    const size = sizes[sizeIndex]
    const alternative = preferredFit === 'Fitted' ? sizes[Math.max(0,sizeIndex+1)] : sizes[Math.min(5,sizeIndex+1)]
    setSizeResult({
      size,
      alternative,
      fit:preferredFit,
      text: `Based on your largest measurement${values.length > 1 ? 's' : ''} (${largest || weight + ' kg'}${largest ? ' cm' : ''}), ${size} is the closest suggested size for ${preferredFit.toLowerCase()} fit. ${alternative} is a useful alternative.`
    })
  }

  const applyTone = tone => {
    const tones = {
      'Fair / Light': {
        palette:['#f1cfaa','#caa39a','#6b7b62','#29364a'],
        text:'Soft pastels, powder blue, sage, cherry red and rose beige may complement a light complexion.'
      },
      'Warm Medium': {
        palette:['#d7c09f','#8c5d55','#4f6043','#1d1e20'],
        text:'Warm neutrals, olive, terracotta, rosewood, emerald and deep navy may complement warm medium tones.'
      },
      'Deep / Rich': {
        palette:['#e0b58b','#a96c5b','#71805a','#171a24'],
        text:'Jewel tones, cobalt, emerald, wine, gold and bright white may create a rich, vibrant contrast.'
      },
      'Cool Medium': {
        palette:['#c9b6ae','#7c7f9e','#55716e','#24263d'],
        text:'Cool blues, soft lavender, charcoal, icy pink and true jewel tones may complement cool medium tones.'
      }
    }
    const selected = tones[tone]
    setToneLabel(tone)
    setPalette(selected.palette)
    setToneResult(selected.text)
  }

  const analyzeColors = () => {
    if (!preview) {
      applyTone(toneLabel)
      return
    }
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 80
      canvas.height = 80
      const context = canvas.getContext('2d', { willReadFrequently:true })
      context.drawImage(image, 0, 0, 80, 80)
      const data = context.getImageData(24, 24, 32, 32).data
      let red = 0, green = 0, blue = 0, count = 0
      for (let i = 0; i < data.length; i += 16) {
        red += data[i]; green += data[i+1]; blue += data[i+2]; count++
      }
      const r = red/count, g = green/count, b = blue/count
      const brightness = (r + g + b) / 3
      let tone
      if (brightness > 205) tone = 'Fair / Light'
      else if (r > g + 12 && r > b + 18) tone = 'Warm Medium'
      else if (b > r + 8) tone = 'Cool Medium'
      else tone = 'Deep / Rich'
      applyTone(tone)
    }
    image.src = preview
  }
  const addEvent = e => { e.preventDefault(); if(eventName && eventDate) { setEvents(v => [...v,{name:eventName,date:eventDate,occasion}]); setEventName(''); setEventDate('') } }
  return <main className="studio-page"><aside className="studio-aside"><div className="studio-title"><span className="eyebrow"><Sparkles size={14}/> DEMO MODE</span><h1>FitFusion<br/>AI Studio</h1></div><div className="studio-tabs">{tabs.map(([key,label,Icon]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon size={18}/><span>{label}</span></button>)}</div></aside><section className="studio-work">
    {tab === 'size' && <FeatureShell title="Smart Size & Fit" text="Find a size that may suit your body measurements and preferred fit."><div className="demo-note">Enter real measurements for the closest demo estimate. Camera measurement is a prototype and should be checked by a fitting expert.</div><div className="measurement-layout"><div className="upload-card" onClick={() => document.getElementById('size-photo')?.click()}>{preview ? <img src={preview} alt="Preview"/> : <><Camera/><b>Upload or capture photo</b><span>JPG or PNG</span></>}<input id="size-photo" type="file" accept="image/*" onChange={upload}/></div><div className="measurement-form"><div className="form-grid">{[['Height','height','cm'],['Weight','weight','kg'],['Bust / chest','chest','cm'],['Waist','waist','cm'],['Hip','hip','cm']].map(([label,key,suffix]) => <label key={key}>{label}<div><input type="number" min="1" value={measurements[key]} onChange={e => updateMeasurement(key,e.target.value)} placeholder={key === 'height' ? 'e.g. 170' : key === 'weight' ? 'e.g. 68' : 'e.g. 92'}/><span>{suffix}</span></div></label>)}</div><label>Preferred fit<select value={preferredFit} onChange={e => setPreferredFit(e.target.value)}><option>Regular</option><option>Relaxed</option><option>Fitted</option><option>Oversized</option></select></label><button className="primary" onClick={findSize}>Find my size</button></div></div>{sizeResult && <div className="size-result"><div><span>Suggested size</span><strong>{sizeResult.size}</strong></div><div><b>{sizeResult.fit} fit</b>{sizeResult.alternative && <p><b>Alternative: {sizeResult.alternative}</b></p>}<p>{sizeResult.text}</p></div></div>}</FeatureShell>}
    {tab === 'tryon' && <FeatureShell title="Virtual Try-On" text="See how a selected catalog outfit could look on you."><p className="tryon-privacy-note">Your photo and the selected product image are sent to Google's Gemini API to generate the try-on image. Avoid uploading sensitive photos.</p><div className="tryon-layout"><div className="tryon-upload-column"><div className="upload-card large" onClick={() => document.getElementById('try-photo')?.click()}>{tryOnPhoto ? <img src={tryOnPhoto} alt="Your photo"/> : <><Upload/><b>Upload your photo</b><span>JPG, PNG, or WebP (up to 8 MB)</span></>}<input id="try-photo" type="file" accept="image/jpeg,image/png,image/webp" onClick={e => e.stopPropagation()} onChange={uploadTryOnPhoto}/></div><button className="text-button tryon-reset" onClick={resetTryOn}>Reset photo</button>{tryOnError && <p className="tryon-error" role="alert">{tryOnError}</p>}</div><div className="tryon-result"><label className="eyebrow" htmlFor="try-product">SELECT A PRODUCT</label><select id="try-product" value={tryOnProductId} onChange={e => { setTryOnProductId(e.target.value); setTryOnResult(''); setTryOnError('') }}>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select>{(() => { const selectedProduct = products.find(product => product.id === tryOnProductId) || products[0]; return <><img src={selectedProduct.image} alt={selectedProduct.name}/><h3>{selectedProduct.name}</h3><button className="primary" onClick={generateTryOn} disabled={!tryOnPhoto || tryOnLoading}>{tryOnLoading ? 'Generating your try-on…' : 'Generate virtual try-on'}</button>{!tryOnPhoto && <span className="tryon-help">Upload your photo to enable virtual try-on.</span>}{tryOnLoading && <p className="tryon-progress" role="status">Gemini is generating your image. This may take a little while.</p>}{tryOnResult && <div className="tryon-preview-result"><span className="eyebrow">AI VIRTUAL TRY-ON</span><img className="tryon-generated-image" src={tryOnResult} alt={`AI virtual try-on wearing ${selectedProduct.name}`}/><a className="secondary tryon-download" href={tryOnResult} download="style-center-virtual-try-on.png">Download try-on image</a></div>}</> })()}</div></div></FeatureShell>}
    {tab === 'color' && <FeatureShell title="Color Advisor" text="Upload a portrait or choose your complexion tone to see a personalized clothing palette."><div className="color-layout"><div className="portrait-upload" onClick={() => document.getElementById('color-photo')?.click()}>{preview ? <img src={preview} alt="Portrait preview"/> : <><Camera/><b>Upload a portrait</b><span>Natural lighting works best</span></>}<input id="color-photo" type="file" accept="image/*" onChange={upload}/></div><div className="palette-panel"><span className="eyebrow">ESTIMATED PALETTE · {toneLabel}</span><div className="tone-options">{['Fair / Light','Warm Medium','Cool Medium','Deep / Rich'].map(tone => <button key={tone} className={toneLabel === tone ? 'selected' : ''} onClick={() => applyTone(tone)}>{tone}</button>)}</div><div className="palette">{palette.map((color,i)=><button key={i} style={{background:color}} title={color} onClick={() => setPalette(p => p.map((c,n)=>n===i?(p[i] === palette[0]?'#777a67':palette[0]):c))}/>)}</div><button className="secondary analyze-button" onClick={analyzeColors}>Analyze photo colors</button><h3>Recommended clothing colors</h3><p>{toneResult}</p><div className="matched-products">{products.filter(p => toneLabel === 'Deep / Rich' ? p.colors.some(c => ['Wine','Navy','Blue','Black','Rose'].includes(c)) : toneLabel === 'Cool Medium' ? p.colors.some(c => ['Blue','Lavender','Grey','Charcoal','Black'].includes(c)) : p.colors.length).slice(0,3).map(p => <img key={p.id} src={p.image} alt={p.name}/>)}</div></div></div></FeatureShell>}
    {tab === 'wardrobe' && <FeatureShell title="AI Wardrobe Stylist" text="Build outfits from pieces you already own."><div className="wardrobe-toolbar"><select value={occasion} onChange={e => setOccasion(e.target.value)}>{['College','Office','Farewell','Wedding','Family dinner','Casual outing','Party','Travel','Interview'].map(o => <option key={o}>{o}</option>)}</select><button className="secondary" onClick={() => setWardrobe(v => [...v,{name:`New wardrobe item ${v.length+1}`,color:'Custom'}])}><Plus size={16}/> Add item</button></div><div className="wardrobe-grid">{wardrobe.map((item,i)=><div className="wardrobe-item" key={`${item.name}-${i}`}><div><Shirt/></div><b>{item.name}</b><span>{item.color}</span><button onClick={() => setWardrobe(v => v.filter((_,n)=>n!==i))} aria-label="Remove"><Trash2 size={15}/></button></div>)}</div><button className="primary" onClick={() => setOutfitGenerated(true)}>Generate outfit</button>{outfitGenerated && <div className="outfit-result"><div><span>Top</span><b>Ivory shirt</b></div><div><span>Bottom</span><b>Tailored trousers</b></div><div><span>Shoes</span><b>Tan loafers</b></div><div><span>Accessories</span><b>Minimal watch</b></div><p>This combination keeps {occasion.toLowerCase()} dressing polished, comfortable and easy to repeat.</p></div>}</FeatureShell>}
    {tab === 'calendar' && <FeatureShell title="Outfit Calendar" text="Plan what to wear for your upcoming events."><form className="event-form" onSubmit={addEvent}><input value={eventName} onChange={e=>setEventName(e.target.value)} placeholder="Event name"/><input type="date" value={eventDate} onChange={e=>setEventDate(e.target.value)}/><select value={occasion} onChange={e=>setOccasion(e.target.value)}>{['Wedding','Office','Farewell','Family dinner','Party','Travel'].map(o=><option key={o}>{o}</option>)}</select><button className="primary">Add event</button></form><div className="events">{events.length ? events.map((e,i)=><div className="event-card" key={i}><div><b>{e.name}</b><span>{e.date}</span></div><span>{e.occasion}</span></div>) : <div className="calendar-empty"><CalendarDays/><p>No events yet. Add your first occasion above.</p></div>}</div></FeatureShell>}
    {tab === 'assistant' && <FeatureShell title="AI Shopping Assistant" text="Ask for outfit ideas, fit help or product recommendations."><div className="chat-box"><div className="messages">{messages.map((m,i)=><div key={i} className={m.from === 'user'?'message user':'message ai'}>{m.text}</div>)}{chatLoading && <div className="message ai" role="status">Gemini is thinking…</div>}</div>{chatError && <p className="tryon-error" role="alert">{chatError}</p>}<div className="prompt-list">{['Find an outfit for my farewell','I need a professional outfit','Show comfortable outfits','Help me find my size'].map(p=><button key={p} onClick={()=>send(p)} disabled={chatLoading}>{p}</button>)}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();send()}}><input value={chat} onChange={e=>setChat(e.target.value)} placeholder="Ask FitFusion..." disabled={chatLoading}/><button aria-label="Send" disabled={chatLoading}><ArrowRight/></button></form></div></FeatureShell>}
  </section></main>
}
