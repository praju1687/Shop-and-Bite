import React, { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Search, Heart, UserRound, Menu, X, Plus, Minus, Star, ArrowRight, MapPin, Truck, ShieldCheck, Sparkles, Utensils, Package, ChevronRight, CheckCircle2, Trash2, SlidersHorizontal } from "lucide-react";
import { products, foods } from "./data";

const money = n => `₹${n.toLocaleString("en-IN")}`;
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function App() {
  const [section,setSection] = useState("home");
  const [cart,setCart] = useState(()=>read("sb-cart",[]));
  const [wishlist,setWishlist] = useState(()=>read("sb-wishlist",[]));
  const [orders,setOrders] = useState(()=>read("sb-orders",[]));
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All");
  const [sort,setSort] = useState("featured");
  const [selected,setSelected] = useState(null);
  const [drawer,setDrawer] = useState(false);
  const [account,setAccount] = useState(()=>read("sb-user",null));
  const [loginOpen,setLoginOpen] = useState(false);
  const [checkoutOpen,setCheckoutOpen] = useState(false);
  const [toast,setToast] = useState("");
  const [mobileNav,setMobileNav] = useState(false);
  const [delivery,setDelivery] = useState("Chennai");

  useEffect(()=>localStorage.setItem("sb-cart",JSON.stringify(cart)),[cart]);
  useEffect(()=>localStorage.setItem("sb-wishlist",JSON.stringify(wishlist)),[wishlist]);
  useEffect(()=>localStorage.setItem("sb-orders",JSON.stringify(orders)),[orders]);
  useEffect(()=>{ if(account) localStorage.setItem("sb-user",JSON.stringify(account)); else localStorage.removeItem("sb-user"); },[account]);
  useEffect(()=>{ if(toast){const t=setTimeout(()=>setToast(""),2400);return ()=>clearTimeout(t)}},[toast]);

  const all = section==="food" ? foods : products;
  const categories = ["All",...new Set(all.map(x=>x.category))];
  const filtered = useMemo(()=>{
    let list=all.filter(x=>(category==="All"||x.category===category) && `${x.name} ${x.category} ${x.restaurant||""}`.toLowerCase().includes(query.toLowerCase()));
    if(sort==="low") list.sort((a,b)=>a.price-b.price);
    if(sort==="high") list.sort((a,b)=>b.price-a.price);
    if(sort==="rating") list.sort((a,b)=>b.rating-a.rating);
    return list;
  },[all,category,query,sort]);
  const count=cart.reduce((s,x)=>s+x.qty,0);
  const subtotal=cart.reduce((s,x)=>s+x.price*x.qty,0);
  const add=(item)=>{setCart(old=>{const found=old.find(x=>x.id===item.id);return found?old.map(x=>x.id===item.id?{...x,qty:x.qty+1}:x):[...old,{...item,qty:1,type:item.restaurant?"food":"product"}]});setToast("Added to your bag");};
  const changeQty=(id,delta)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));
  const toggleWish=(item)=>{setWishlist(old=>old.some(x=>x.id===item.id)?old.filter(x=>x.id!==item.id):[...old,item]);setToast(wishlist.some(x=>x.id===item.id)?"Removed from wishlist":"Saved to wishlist");};
  const go=(s)=>{setSection(s);setCategory("All");setQuery("");setMobileNav(false);setDrawer(false);window.scrollTo({top:0,behavior:"smooth"});};
  const placeOrder=(e)=>{e.preventDefault();if(!cart.length)return;const order={id:"SB"+Date.now().toString().slice(-7),date:new Date().toLocaleDateString("en-IN"),items:cart,total:subtotal+(subtotal>=499?0:39)+20,status:"Order confirmed"};setOrders(old=>[order,...old]);setCart([]);setCheckoutOpen(false);setToast("Order placed successfully!");go("orders");};

  const Card=({item})=><article className="item-card">
    <div className="item-image" onClick={()=>setSelected(item)}>
      <img src={item.image} alt={item.name} loading="lazy" onError={e=>{e.currentTarget.src="https://images.unsplash.com/photo-1493857671505-72967e2e2760?w=900"}}/>
      {item.tag&&<span className="tag">{item.tag}</span>}
      <button className={`wish ${wishlist.some(x=>x.id===item.id)?"active":""}`} onClick={e=>{e.stopPropagation();toggleWish(item)}} aria-label="Toggle wishlist"><Heart size={17} fill={wishlist.some(x=>x.id===item.id)?"currentColor":"none"}/></button>
    </div>
    <div className="item-info">
      <div className="item-category">{item.category}</div>
      <h3 onClick={()=>setSelected(item)}>{item.name}</h3>
      {item.restaurant&&<p className="restaurant">{item.restaurant} <span>·</span> {item.time}</p>}
      <div className="item-bottom"><div><strong>{money(item.price)}</strong>{item.oldPrice&&<del>{money(item.oldPrice)}</del>}<span className="rating"><Star size={13} fill="currentColor"/> {item.rating}</span></div><button className="add-btn" onClick={()=>add(item)}><Plus size={16}/> Add</button></div>
    </div>
  </article>;

  return <div className="app">
    <div className="top-strip"><span>✨ Little treats, lovely finds — all in one place.</span><span className="top-right"><ShieldCheck size={14}/> Safe & simple demo checkout</span></div>
    <header className="header">
      <button className="icon-btn mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button>
      <button className="brand" onClick={()=>go("home")}><span className="brand-mark"><ShoppingBag size={22}/></span><span>shop <b>&</b> bite<small>SHOP HAPPY. EAT HAPPY.</small></span></button>
      <div className="location"><MapPin size={17}/><span><small>Delivering to</small><b>{delivery}</b></span><ChevronRight size={14}/></div>
      <label className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products, food, brands..."/>{query&&<button onClick={()=>setQuery("")}><X size={16}/></button>}<kbd>⌘ K</kbd></label>
      <div className="header-actions"><button className="icon-btn" onClick={()=>go("wishlist")} title="Wishlist"><Heart/><span className="action-label">Wishlist</span></button><button className="icon-btn" onClick={()=>setLoginOpen(true)} title="Account"><UserRound/><span className="action-label">{account?account.name.split(" ")[0]:"Account"}</span></button><button className="cart-head" onClick={()=>setDrawer(true)}><ShoppingBag size={18}/><span>Bag</span><b>{count}</b></button></div>
    </header>
    <nav className={`nav ${mobileNav?"nav-open":""}`}>
      <div className="nav-inner"><button className={section==="home"?"selected":""} onClick={()=>go("home")}>Home</button><button className={section==="shop"?"selected":""} onClick={()=>go("shop")}><Package size={15}/> Shop</button><button className={section==="food"?"selected":""} onClick={()=>go("food")}><Utensils size={15}/> Food delivery</button><button className={section==="orders"?"selected":""} onClick={()=>go("orders")}>My orders</button><span className="nav-spacer"/><span className="nav-promise"><Truck size={15}/> Free delivery on orders over ₹499</span></div>
    </nav>

    {section==="home"&&<main>
      <section className="hero wrap">
        <div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> YOUR EVERYDAY HAPPY PLACE</span><h1>Good things.<br/><em>Great bites.</em><br/>All in one place.</h1><p>From little lifestyle upgrades to your favourite comfort food — discover more reasons to smile.</p><div className="hero-buttons"><button className="primary" onClick={()=>go("shop")}>Explore shopping <ArrowRight size={17}/></button><button className="secondary" onClick={()=>go("food")}>Order food <Utensils size={16}/></button></div><div className="hero-proof"><span><b>✦</b> Curated finds</span><span><b>✦</b> Local favourites</span><span><b>✦</b> Easy checkout</span></div></div>
        <div className="hero-visual"><div className="hero-photo hero-photo-main"><img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000" alt="Fresh delicious food"/></div><div className="hero-photo hero-photo-small"><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700" alt="Red sneakers"/></div><div className="floating-note"><span>💛</span><div><b>A little bit of everything</b><small>Just the way you like it</small></div></div><div className="hero-sticker">SHOP<br/>&<br/>BITE</div></div>
      </section>
      <section className="wrap quick-cats"><div className="section-heading"><div><span className="eyebrow">WHAT ARE YOU IN THE MOOD FOR?</span><h2>Pick your happy</h2></div></div><div className="quick-grid"><button className="quick-card shop-quick" onClick={()=>go("shop")}><span className="quick-emoji">🛍️</span><b>Shop essentials</b><small>Find your next favourite</small><ArrowRight size={18}/></button><button className="quick-card food-quick" onClick={()=>go("food")}><span className="quick-emoji">🍔</span><b>Order delicious food</b><small>Good food, good mood</small><ArrowRight size={18}/></button><button className="quick-card home-quick" onClick={()=>go("shop")}><span className="quick-emoji">🏡</span><b>Refresh your space</b><small>Lovely things for home</small><ArrowRight size={18}/></button><button className="quick-card treat-quick" onClick={()=>go("food")}><span className="quick-emoji">🍰</span><b>Sweet little treats</b><small>Make today sweeter</small><ArrowRight size={18}/></button></div></section>
      <section className="wrap section-block"><div className="section-heading"><div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Trending finds <span>✦</span></h2><p>Everyday favourites worth adding to your cart.</p></div><button className="text-link" onClick={()=>go("shop")}>View all products <ArrowRight size={16}/></button></div><div className="product-grid">{products.slice(0,4).map(x=><Card key={x.id} item={x}/>)}</div></section>
      <section className="food-banner wrap"><div><span className="eyebrow">A GOOD MEAL IS ALWAYS A GOOD IDEA</span><h2>Cravings called.<br/><em>We answered.</em></h2><p>Explore delicious picks from burgers to biryani, delivered to your door.</p><button className="primary" onClick={()=>go("food")}>Explore food <ArrowRight size={17}/></button></div><img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900" alt="Delicious burger"/></section>
      <section className="wrap section-block"><div className="section-heading"><div><span className="eyebrow">MADE FOR YOUR CRAVINGS</span><h2>Popular bites <span>♡</span></h2><p>Comfort food and feel-good flavours.</p></div><button className="text-link" onClick={()=>go("food")}>See food menu <ArrowRight size={16}/></button></div><div className="product-grid">{foods.slice(0,4).map(x=><Card key={x.id} item={x}/>)}</div></section>
      <section className="benefits wrap"><div><Truck/><b>Convenient delivery</b><small>Easy shopping from your screen</small></div><div><ShieldCheck/><b>Simple & secure</b><small>Clear totals before checkout</small></div><div><Heart/><b>Made with care</b><small>Curated finds and tasty picks</small></div></section>
    </main>}

    {(section==="shop"||section==="food")&&<main className="wrap listing-page"><div className="listing-hero"><div><span className="eyebrow">{section==="food"?"FRESHLY MADE, JUST FOR YOU":"A FEW LOVELY THINGS"}</span><h1>{section==="food"?"What's cooking?":"Find your next favourite."}</h1><p>{section==="food"?"Explore delicious dishes and local favourites for every craving.":"Discover thoughtful picks for your everyday life."}</p></div><div className="listing-art">{section==="food"?"🍜":"🛍️"}</div></div><div className="listing-tools"><div className="chips">{categories.map(c=><button key={c} className={category===c?"chip active":"chip"} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="sort"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></label></div><div className="results-line">{filtered.length} {section==="food"?"dishes":"products"} found</div>{filtered.length?<div className="product-grid">{filtered.map(x=><Card key={x.id} item={x}/>)}</div>:<div className="empty"><Search size={34}/><h3>No matches found</h3><p>Try another search or category.</p><button className="secondary" onClick={()=>{setQuery("");setCategory("All")}}>Clear filters</button></div>}</main>}

    {section==="wishlist"&&<main className="wrap listing-page"><div className="page-title"><span className="eyebrow">SAVED WITH LOVE</span><h1>Your wishlist <span>♡</span></h1><p>Your little collection of things to come back to.</p></div>{wishlist.length?<div className="product-grid">{wishlist.map(x=><Card key={x.id} item={x}/>)}</div>:<div className="empty"><Heart size={36}/><h3>Your wishlist is waiting</h3><p>Tap the heart on anything you love to save it here.</p><button className="primary" onClick={()=>go("shop")}>Discover products</button></div>}</main>}
    {section==="orders"&&<main className="wrap listing-page"><div className="page-title"><span className="eyebrow">YOUR SHOP & BITE HISTORY</span><h1>My orders</h1><p>All your demo orders, together in one place.</p></div>{orders.length?orders.map(o=><div className="order-card" key={o.id}><div className="order-top"><div><b>Order #{o.id}</b><small>Placed on {o.date}</small></div><span className="status"><CheckCircle2 size={15}/>{o.status}</span><strong>{money(o.total)}</strong></div><div className="order-items">{o.items.map(i=><span key={i.id}>{i.name} × {i.qty}</span>)}</div></div>):<div className="empty"><Package size={36}/><h3>No orders yet</h3><p>Your next favourite thing or delicious meal is just a few clicks away.</p><button className="primary" onClick={()=>go("shop")}>Start exploring</button></div>}</main>}

    <footer className="footer"><div className="wrap footer-main"><div className="footer-brand"><div className="brand"><span className="brand-mark"><ShoppingBag size={22}/></span><span>shop <b>&</b> bite<small>SHOP HAPPY. EAT HAPPY.</small></span></div><p>Your everyday happy place for lovely finds and delicious bites.</p></div><div><b>Explore</b><button onClick={()=>go("shop")}>Shop products</button><button onClick={()=>go("food")}>Food delivery</button><button onClick={()=>go("wishlist")}>Wishlist</button></div><div><b>Your account</b><button onClick={()=>go("orders")}>My orders</button><button onClick={()=>setLoginOpen(true)}>Sign in</button><button onClick={()=>setDrawer(true)}>Shopping bag</button></div><div className="footer-note"><span>Made for everyday joy ✨</span><small>Demo storefront · No real payments or deliveries</small></div></div><div className="wrap copyright">© 2026 Shop & Bite. A frontend demo experience.</div></footer>

    {drawer&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setDrawer(false)}}><aside className="drawer"><div className="drawer-head"><div><span className="eyebrow">YOUR PICKS</span><h2>Shopping bag ({count})</h2></div><button className="icon-btn" onClick={()=>setDrawer(false)}><X/></button></div>{cart.length?<><div className="cart-items">{cart.map(x=><div className="cart-row" key={x.id}><img src={x.image} alt={x.name}/><div className="cart-details"><b>{x.name}</b><small>{x.type==="food"?"Food delivery":"Shopping"}</small><strong>{money(x.price)}</strong><div className="qty"><button onClick={()=>changeQty(x.id,-1)}><Minus size={13}/></button><span>{x.qty}</span><button onClick={()=>changeQty(x.id,1)}><Plus size={13}/></button></div></div><button className="remove" onClick={()=>setCart(old=>old.filter(y=>y.id!==x.id))}><Trash2 size={16}/></button></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>{subtotal>=499?"FREE":money(39)}</b></div><div><span>Platform fee</span><b>₹20</b></div><div className="total"><span>Total</span><strong>{money(subtotal+(subtotal>=499?0:39)+20)}</strong></div><button className="primary full" onClick={()=>{setDrawer(false);setCheckoutOpen(true)}}>Continue to checkout <ArrowRight size={17}/></button><small className="demo-note">Demo checkout only — no payment will be collected.</small></div></>:<div className="empty cart-empty"><ShoppingBag size={38}/><h3>Your bag is empty</h3><p>Add something lovely to get started.</p><button className="primary" onClick={()=>{setDrawer(false);go("shop")}}>Explore products</button></div>}</aside></div>}

    {selected&&<div className="overlay modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><div className="detail-modal"><button className="close-modal" onClick={()=>setSelected(null)}><X/></button><img src={selected.image} alt={selected.name}/><div className="detail-content"><span className="eyebrow">{selected.category}</span><h2>{selected.name}</h2>{selected.restaurant&&<p className="restaurant">{selected.restaurant} · {selected.time}</p>}<div className="detail-rating"><Star size={15} fill="currentColor"/> {selected.rating} rating</div><p>{selected.description}</p><div className="detail-price">{money(selected.price)} {selected.oldPrice&&<del>{money(selected.oldPrice)}</del>}</div><div className="detail-actions"><button className="primary" onClick={()=>{add(selected);setSelected(null)}}><Plus size={17}/> Add to bag</button><button className="secondary" onClick={()=>toggleWish(selected)}><Heart size={17}/> Wishlist</button></div></div></div></div>}

    {loginOpen&&<div className="overlay modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setLoginOpen(false)}}><form className="form-modal" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);setAccount({name:data.get("name"),email:data.get("email")});setLoginOpen(false);setToast("Welcome to Shop & Bite!")}}><button type="button" className="close-modal" onClick={()=>setLoginOpen(false)}><X/></button><span className="eyebrow">HELLO THERE 👋</span><h2>{account?"Your account":"Welcome to Shop & Bite"}</h2><p>Sign in to keep your little favourites together.</p><label>Your name<input name="name" required defaultValue={account?.name||""} placeholder="Enter your name"/></label><label>Email address<input name="email" type="email" required defaultValue={account?.email||""} placeholder="you@example.com"/></label><button className="primary full">Continue <ArrowRight size={17}/></button><small className="demo-note">Frontend demo account. No password or server authentication.</small>{account&&<button type="button" className="logout" onClick={()=>{setAccount(null);setLoginOpen(false);setToast("Signed out")}}>Sign out</button>}</form></div>}

    {checkoutOpen&&<div className="overlay modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckoutOpen(false)}}><form className="form-modal checkout-modal" onSubmit={placeOrder}><button type="button" className="close-modal" onClick={()=>setCheckoutOpen(false)}><X/></button><span className="eyebrow">ALMOST THERE</span><h2>Delivery details</h2><p>Just a few details for your demo order.</p><label>Full name<input required defaultValue={account?.name||""} placeholder="Your name"/></label><label>Phone number<input required type="tel" pattern="[0-9+ ()-]{8,}" placeholder="Your contact number"/></label><label>Delivery address<textarea required rows="3" placeholder="House / street / area"/></label><label>City<input required defaultValue={delivery} onChange={e=>setDelivery(e.target.value)} /></label><div className="checkout-total"><span>Payable total (demo)</span><b>{money(subtotal+(subtotal>=499?0:39)+20)}</b></div><button className="primary full">Place demo order <CheckCircle2 size={17}/></button><small className="demo-note">No real payment or delivery is initiated.</small></form></div>}
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}
export default App;