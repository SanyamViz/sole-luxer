'use strict';

const categories = ['Shop All', 'Heels', 'Flats & Sliders', 'Wedges', 'Juttis & Kolhapuris', 'Ballerinas'];
const styles = [
  ['pearl-bow-heels', 'Pearl Bow Heels', 1],
  ['black-bead-heels', 'Black Bead Heels', 1],
  ['crystal-bow-heels', 'Crystal Bow Heels', 1],
  ['white-flower-heels', 'White Flower Heels', 1],
  ['butterfly-kitten-heels', 'Butterfly Kitten Heels', 1],
  ['mirror-stone-heels', 'Mirror Stone Heels', 1],
  ['pearl-stone-sliders', 'Pearl Stone Sliders', 2],
  ['rainbow-stone-sliders', 'Rainbow Stone Sliders', 2],
  ['gold-bow-flats', 'Gold Bow Flats', 2],
  ['palm-beach-sandals', 'Palm Beach Sandals', 2],
  ['embroidered-flats', 'Embroidered Flats', 2],
  ['golden-stone-wedges', 'Golden Stone Wedges', 3],
  ['beaded-cork-wedges', 'Beaded Wedges', 3],
  ['shell-kolhapuri', 'Shell Kolhapuri', 4],
  ['beaded-jutti', 'Beaded Jutti', 4],
  ['bow-ballerinas', 'Bow Ballerinas', 5]
].map(([slug,name,cat],id) => ({slug,name,cat,id}));
const sizes = [36,37,38,39,40,41];
const $ = (selector,root=document) => root.querySelector(selector);
const $$ = (selector,root=document) => Array.from(root.querySelectorAll(selector));
const panel = $('#panel');
const ico = id => `<svg aria-hidden="true" class="icon"><use href="#${id}"/></svg>`;
const storage = {
  read(key) {
    try { return JSON.parse(localStorage.getItem('sole-demo-v1-'+key)); } catch { return null; }
  },
  write(key, value) {
    try { localStorage.setItem('sole-demo-v1-'+key, JSON.stringify(value)); } catch {}
  }
};
const isStyle = id => Number.isInteger(id) && !!styles[id];
const isItem = it => it && isStyle(it.id) && sizes.includes(it.size) && Number.isSafeInteger(it.qty) && it.qty > 0;
const savedList = key => Array.isArray(storage.read(key)) ? storage.read(key) : [];
let cart = savedList('cart').filter(isItem);
let saved = new Set(savedList('wishlist').filter(isStyle));
let chosen = new Map();
let category = 0, angle = 0, activeProduct = 0, query = '', lastScreen = '', view = '';
let guideFrom, checkoutDraft = {}, sessionReceipt;
let allowSparkle = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const countPairs = items => items.reduce((a,it)=>a+it.qty,0);
const quantityText = items => `${countPairs(items)} ${countPairs(items) === 1 ? 'pair' : 'pairs'}`;

function contact(id, fit=false) {
  const text = isStyle(id) ? `Hi Sole Luxer! I have a question about ${styles[id].name}${chosen.has(id) ? ', EU size '+chosen.get(id) : ''}.` :
    fit ? 'Hi Sole Luxer! Could you help me find my size?' : 'Hi Sole Luxer! I have a question about your footwear.';
  return `<a class="contact" target="_blank" rel="noopener noreferrer" href="https://wa.me/919521870718?text=${encodeURIComponent(text)}">${ico('chat')}<span>Ask on WhatsApp</span></a>`;
}
function photo(id, side=0, extra='') {
  const p = styles[id];
  const smaller = (id !== 0 || side) && !extra;
  const file = 'images/'+p.slug+(side?'-side':'')+(smaller?'-small':'')+'.webp';
  const alt = p.name + (id===0 ? (side?' from the side':' from the front') : '');
  const priority = smaller && id !== 0 ? 'loading="lazy" fetchpriority="low"' : extra ? 'fetchpriority="high"' : '';
  const image = `<img src="${file}" alt="${alt}" decoding="async" ${priority}>`;
  return `<span class="photo style-${id} ${side?'side':''} ${extra}">${image}</span>`;
}
function showGallery() {
  const g = $('#gallery');
  g.innerHTML = `<button class="hero-photo" data-act="zoom" aria-label="Enlarge ${angle?'side':'front'} view">
    ${photo(0,angle,'main-photo')}<span class="expand">${ico('expand')}</span>
  </button>
  <div class="thumbs" role="group" aria-label="Choose a view">${thumbnails()}</div>`;
}
function thumbnails() {
  return ['Front view','Side view'].map((label,i)=>`<button data-act="angle" data-id="${i}" aria-pressed="${i===angle}" aria-label="${label}">${photo(0,i)}</button>`).join('');
}
function changeAngle(value) {
  angle=value;
  const el = document.activeElement;
  const focusInGallery = $('#gallery').contains(el);
  showGallery();
  if (view==='zoom') showZoom();
  if (focusInGallery || view==='zoom') $(`[data-act=angle][data-id="${angle}"]`,view==='zoom'?panel:$('#gallery')).focus({preventScroll:true});
}
function showZoom() {
  showPanel('zoom',`<h2 class="sr-only" id="panel-title">Pearl Bow Heels</h2>${closer()}
    <div class="zoom-view">${photo(0,angle,'detail')}</div><div class="thumbs">${thumbnails()}</div>`);
}
function saveButton(id) {
  return `<button class="wish" data-act="wish" data-id="${id}" aria-label="Save ${styles[id].name} to wishlist" aria-pressed="${saved.has(id)}">${ico('heart')}</button>`;
}
function productInfo(id, hero=false) {
  const p = styles[id], tag = hero ? 'h1' : 'h2';
  return `<div class="eyebrow"><span class="sprig"></span>${hero ? 'The Festive Edit' : categories[p.cat]}</div>
    <${tag} ${hero?'':'id="panel-title"'}>${p.name}</${tag}>
    <p class="price">Sample price</p>
    ${hero?'<p class="description">Ivory slingbacks with pearl-dotted bows for weddings and evening parties.</p>':''}
    <div class="picker" data-product="${id}">
      <div class="size-header"><span>Select size <span class="unit">(EU)</span></span><a class="guide-link" data-act="guide" href="#size-guide">${ico('ruler')}<span>Size guide</span></a></div>
      <div class="size-row" role="group" aria-label="Select EU size">${sizes.map(s=>`<button class="size" data-act="size" data-id="${s}" aria-pressed="${chosen.get(id)===s}">${s}</button>`).join('')}</div>
      <p role="alert" class="error" hidden>Please select a size before adding to cart.</p>
      <div class="buy-row"><button class="primary" data-act="add" data-id="${id}">${ico('bag')}Add to cart</button>${saveButton(id)}</div>
      <div class="product-help">${contact(id)}</div>
    </div>`;
}
function selectSize(btn) {
  const picker=btn.closest('[data-product]'), id = +picker.dataset.product, size = +btn.dataset.id;
  chosen.set(id,size);
  $$(`[data-product="${id}"]`).forEach(area=>{
    $$('.size',area).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.id)===size));
    $('.error',area).hidden=true;
    $('.product-help',area).innerHTML=contact(id);
  });
}
function navLinks(start=0) {
  return categories.map((name,i)=> i < start ? '' : `<a data-act="category" data-id="${i}" href="#collection" ${i===category?'aria-current="true"':''}>${name}</a>`).join('');
}
function card(p) {
  return `<article class="card">
    <button class="card-link" data-act="product" data-id="${p.id}" aria-label="Choose size for ${p.name}">
      <span class="frame">${photo(p.id)}</span>
      <span class="card-info"><span><span class="card-title">${p.name}</span><span class="card-price">Sample price</span></span>
        <span class="quick-add">${ico('plus')}</span>
      </span>
    </button>
    ${saveButton(p.id)}
  </article>`;
}
function showGrid() {
  $('.desktop-nav').innerHTML=navLinks();
  const filters=$('.category-links');
  filters.innerHTML=navLinks();
  const active=$('[aria-current]',filters);
  filters.scrollLeft+=active.getBoundingClientRect().left-filters.getBoundingClientRect().left+(active.offsetWidth-filters.clientWidth)/2;
  $('#collection-title').textContent=category?categories[category]:'Shop the Collection';
  const items=styles.filter(p=>category?p.cat===category:p.id!==0);
  $('#grid').classList.toggle('short-list',items.length<3);
  $('#grid').innerHTML=items.map(card).join('');
}
function jumpCategory(n) {
  closePanel();
  if (!$('#guide').hidden) {
    history.replaceState(null,'',location.pathname+location.search);
    guideFrom=null;
    route();
  }
  category=n;
  showGrid();
  $('#collection').scrollIntoView({block:'start'});
}
function updateCounts() {
  const n=countPairs(cart);
  $('.count').textContent=n;
  $('[data-act=cart].tool').setAttribute('aria-label',`Cart, ${quantityText(cart)}`);
  $('[data-act=saved].tool').classList.toggle('has-saved',saved.size>0);
  $('[data-act=saved].tool').setAttribute('aria-label',`Wishlist, ${saved.size} saved`);
}
function toggleWish(id) {
  if(saved.has(id)) saved.delete(id); else saved.add(id);
  storage.write('wishlist',Array.from(saved));
  $$(`[data-act=wish][data-id="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',saved.has(id)));
  $('#notice').textContent=styles[id].name + (saved.has(id)?' saved to wishlist.':' removed from wishlist.');
  updateCounts();
  if(view==='saved') showSaved();
}

function closer() {
  return `<button class="tool close" data-act="close" aria-label="Close">${ico('cross')}</button>`;
}
function panelHeading(title) {
  return `<div class="panel-heading"><h2 id="panel-title">${title}</h2>${closer()}</div>`;
}
function showPanel(type,body) {
  view=type;
  panel.className=type;
  panel.innerHTML=body;
  if(!panel.open) panel.showModal();
  $('body').classList.add('locked');
  panel.scrollTop=0;
  const next=type==='search'?$('#search-input') : $('#panel-title');
  next.setAttribute('tabindex',type==='search'?'0':'-1');
  next.focus({preventScroll:true});
}
function closePanel() {
  if(panel.open) panel.close();
  $('body').classList.remove('locked');
  view='';
}
function showMenu() {
  showPanel('menu',`${panelHeading('Shop by category')}<nav>${navLinks()}</nav>
    <a href="#size-guide" class="guide-link" data-act="guide">${ico('ruler')} Size guide</a>
    ${contact()}<p class="location">${ico('pin')} Sri Ganganagar, Rajasthan</p>`);
}
function showProduct(id) {
  activeProduct=id;
  if(view!=='product') lastScreen=view;
  showPanel('product',`${closer()}<div class="product-visual">${photo(id,0,'detail')}</div>
    <div class="product-content">${productInfo(id)}</div>`);
}
function itemButton(p,actions=false) {
  return `<div class="result-row">
    <button data-act="product" data-id="${p.id}">${photo(p.id)}
      <span><strong>${p.name}</strong><span class="card-price">Sample price</span></span>
    </button>${actions?saveButton(p.id):''}</div>`;
}
function showSearch() {
  showPanel('search',`${panelHeading('Search the collection')}
    <label class="searchbox">${ico('search')}<input id="search-input" aria-label="Search styles" type="search" placeholder="Search heels, bows, juttis…" autocomplete="off"></label>
    <div class="panel-scroll" id="results" aria-live="polite"></div>`);
  const input=$('#search-input');
  input.value=query;
  const update=()=>{
    query=input.value;
    const terms=query.toLowerCase().trim().split(/\s+/);
    const matches=styles.filter(p=>terms.every(t=>(p.name+' '+categories[p.cat]).toLowerCase().includes(t)));
    $('#results').innerHTML=matches.map(p=>itemButton(p)).join('') || '<p>No matching pairs. Try another style or category.</p>';
  };
  input.oninput=update; update();
}
function emptyPanel(title,message,symbol) {
  return `${panelHeading(title)}<div class="empty">${ico(symbol)}<p>${message}</p><button class="primary" data-act="browse">Shop the collection</button></div>`;
}
function showSaved() {
  showPanel('saved',saved.size?`${panelHeading('Your wishlist')}<div class="panel-scroll">
    ${Array.from(saved).map(id=>itemButton(styles[id],true)).join('')}</div>`:
    emptyPanel('Your wishlist','Tap the heart on a pair to save it here.','heart'));
}

function saveCart() {
  storage.write('cart', cart);
  if (!cart.length) checkoutDraft={};
  updateCounts();
  $('#notice').textContent=quantityText(cart)+' in cart.';
}
function addToCart(id,button) {
  const size=chosen.get(id);
  if(!size) {
    const picker=button.closest('.picker');
    $('.error',picker).hidden=false;
    $('.size',picker).focus();
    return;
  }
  const line=cart.find(it=>it.id===id && it.size===size);
  if(line) line.qty++; else cart.push({id,size,qty:1});
  saveCart();
  showCart();
}
function cartLine(it,i,editable=true) {
  const name=styles[it.id].name;
  return `<article class="cart-line ${editable?'':'compact'}">${photo(it.id)}
    <div class="line-text">
      <h3>${name}</h3>
      <span>EU ${it.size}${editable?'':' · Qty '+it.qty}</span>
      ${editable?`<div class="stepper" role="group" aria-label="Quantity of ${name}, EU ${it.size}">
        <button data-act="less" data-id="${i}" aria-label="Decrease quantity" ${it.qty===1?'disabled':''}>${ico('minus')}</button>
        <span>${it.qty}</span><button data-act="more" data-id="${i}" aria-label="Increase quantity">${ico('plus')}</button>
      </div>`:''}
    </div>
    <div class="line-right"><span>Sample price</span>${editable?`<button class="text-link" data-act="remove" data-id="${i}" aria-label="Remove ${name}, EU ${it.size}">Remove</button>`:''}</div>
  </article>`;
}
function total(lines) {
  return `<p class="total"><span>Total (${quantityText(lines)})</span><span>Sample price</span></p>`;
}
function showCart() {
  const last=lastReceipt();
  const receipt=last?'<button class="text-link previous" data-act="receipt">View last demo order</button>':'';
  if(!cart.length) {
    showPanel('cart',emptyPanel('Your cart','Your cart is empty.','bag')+receipt);
    return;
  }
  showPanel('cart',`${panelHeading('Your cart')}
    <div class="panel-scroll">${cart.map((it,i)=>cartLine(it,i)).join('')}${receipt}</div>
    <div class="cart-bottom">${total(cart)}
      <button class="primary" data-act="checkout">Checkout</button>
      <button class="text-link" data-act="close">Continue shopping</button>
    </div>`);
}
function adjust(i,act) {
  if(!cart[i])return;
  if(act==='remove') cart.splice(i,1);
  else cart[i].qty=Math.max(1,cart[i].qty+(act==='more'?1:-1));
  const s=$('.panel-scroll').scrollTop;
  saveCart();
  showCart();
  if(!cart.length)return;
  $('.panel-scroll').scrollTop=s;
  let b=$(`[data-act="${act}"][data-id="${Math.min(i,cart.length-1)}"]`,panel);
  if(b?.disabled) b=$(`[data-act="more"][data-id="${i}"]`,panel);
  b?.focus({preventScroll:true});
}
function showCheckout() {
  if(!cart.length) return showCart();
  showPanel('checkout',`${panelHeading('Checkout')}
    <form id="order-form" autocomplete="off">
      <div class="panel-scroll">
        <p class="demo-note"><b>Demo checkout</b> · Use sample details. No payment or delivery will be arranged.</p>
        <div class="form-heading"><h3>Delivery details</h3><button type="button" data-act="example" class="text-link">Use sample details</button></div>
        <div class="fields">
          <label>Full name<input name="customer" maxlength="80" required pattern=".*\\S.*" autocomplete="off"></label>
          <label>Mobile number<span class="phone"><span>+91</span><input type="tel" name="phone" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10 digits" title="Enter a 10-digit mobile number" required></span></label>
          <label class="wide">Street address<input name="street" maxlength="180" required pattern=".*\\S.*" placeholder="House number, street and locality"></label>
          <label>Town or city<input name="city" maxlength="60" required pattern=".*\\S.*"></label>
          <label>State or union territory<input name="state" maxlength="60" required pattern=".*\\S.*"></label>
          <label>PIN code<input name="pin" inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6" placeholder="6 digits" title="Enter a 6-digit PIN code" required></label>
          <label>Country<input value="India" readonly></label>
        </div>
        <div class="form-heading"><h3>Order summary</h3><button type="button" class="text-link" data-act="cart">Edit cart</button></div>
        ${cart.map((it,i)=>cartLine(it,i,false)).join('')}
        <p class="disclaimer">Only the order number and pairs are saved in this browser. Contact and delivery details are discarded.</p>
      </div>
      <div class="cart-bottom">${total(cart)}
        <button type="submit" class="primary">Place demo order</button>
      </div>
    </form>`);
  const form=$('#order-form');
  Object.entries(checkoutDraft).forEach(([k,v])=>form.elements[k].value=v);
  form.oninput=()=>{checkoutDraft=Object.fromEntries(new FormData(form))};
  form.onsubmit=placeOrder;
}
function exampleDetails() {
  const form=$('#order-form');
  checkoutDraft={customer:'Demo Customer',phone:'0000000000',street:'12 Sample Street',city:'Sri Ganganagar',state:'Rajasthan',pin:'335001'};
  Object.entries(checkoutDraft).forEach(([k,v])=>form.elements[k].value=v);
}
function lastReceipt() {
  const r=sessionReceipt || storage.read('receipt');
  return r && /^SL-[A-Z0-9]{6}$/.test(r.code) && Array.isArray(r.lines) && r.lines.every(isItem) ? r : null;
}
function placeOrder(e) {
  e.preventDefault();
  if(!cart.length || !e.currentTarget.reportValidity()) return;
  sessionReceipt={code:'SL-'+Date.now().toString(36).slice(-6).toUpperCase(), lines:cart};
  storage.write('receipt',sessionReceipt);
  cart=[]; saveCart();
  chosen.clear();
  $('#feature-content').innerHTML=productInfo(0,true);
  showReceipt(true);
}
function showReceipt(fresh=false) {
  const r=lastReceipt();
  if(!r)return showCart();
  showPanel('receipt',`${panelHeading(fresh?'Demo order placed':'Last demo order')}
    <div class="panel-scroll">
      <div class="confirmation"><span>${ico('check')}</span><h3>Order ${r.code}</h3>
        <p>This is a demo. No order was sent to the shop and no payment was taken.</p>
      </div>
      ${r.lines.map((it,i)=>cartLine(it,i,false)).join('')}${total(r.lines)}
    </div><div class="cart-bottom"><button class="primary" data-act="browse">Continue shopping</button></div>`);
}

function showGuide() {
  if($('#guide').hidden) guideFrom={scroll:scrollY,view,id:activeProduct};
  closePanel();
  if(location.hash!=='#size-guide') location.hash='size-guide';
  else route();
}
function route() {
  const guide=location.hash==='#size-guide';
  if(guide || !$('#guide').hidden)closePanel();
  $('#guide').hidden=!guide;
  $('#shop').hidden=guide;
  document.title=guide?'Size Guide · Sole Luxer by Nidhi':'Sole Luxer by Nidhi · Demo shop';
  if(guide){
    $('.guide-contact').innerHTML=contact(guideFrom?.view==='product'?guideFrom.id:undefined,true);
    window.scrollTo(0,0);
  } else if(guideFrom && !view) {
    const previous=guideFrom; guideFrom=null;
    window.scrollTo(0,previous.scroll);
    if(previous.view==='product') showProduct(previous.id);
  }
}
function dismiss() {
  if(view==='product' && lastScreen==='search') return showSearch();
  if(view==='product' && lastScreen==='saved') return showSaved();
  if(view==='checkout')return showCart();
  closePanel();
}
function home() {
  closePanel(); guideFrom=null;
  history.replaceState(null,'',location.pathname+location.search);
  route(); category=0; showGrid(); window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-act]');
  if(!control)return;
  if (control.tagName==='A' && (event.ctrlKey || event.metaKey || event.shiftKey))return;
  event.preventDefault();
  const {act,id:raw}=control.dataset, id=Number(raw);
  switch(act) {
    case 'home': home();break;
    case 'menu': showMenu();break;
    case 'search': query=''; showSearch();break;
    case 'category': jumpCategory(id);break;
    case 'browse': jumpCategory(0);break;
    case 'angle': changeAngle(id);break;
    case 'zoom': showZoom();break;
    case 'product': showProduct(id);break;
    case 'size': selectSize(control);break;
    case 'guide': showGuide();break;
    case 'return': if(guideFrom)history.back(); else home();break;
    case 'wish': toggleWish(id);break;
    case 'saved': showSaved();break;
    case 'add': addToCart(id,control);break;
    case 'cart': showCart();break;
    case 'more': case 'less': case 'remove': adjust(id,act);break;
    case 'checkout': showCheckout();break;
    case 'example': exampleDetails();break;
    case 'receipt': showReceipt();break;
    case 'close': dismiss();break;
  }
});
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
});
window.addEventListener('hashchange',route);
let startTouch=null;
document.addEventListener('touchstart',e=>{
  if(e.target.closest('.hero-photo,.zoom-view'))startTouch=e.touches[0];
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!startTouch)return;
  const t=e.changedTouches[0], dx=t.clientX-startTouch.clientX, dy=t.clientY-startTouch.clientY;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6)changeAngle(1-angle);
  startTouch=null;
},{passive:true});

// One short glint, placed on the right bow in the measured front photo.
function sparkle() {
  if(!allowSparkle || angle || view || scrollY<8 || !$('#guide').hidden) return;
  const photo=$('.main-photo'), rect=photo.getBoundingClientRect();
  const ratio=Math.max(rect.width/719,rect.height/820);
  const x=rect.width/2+(512-359.5)*ratio, y=rect.height/2+(862-870)*ratio;
  if(rect.top+y<90 || rect.top+y>innerHeight)return;
  allowSparkle=false;
  const star=document.createElement('span');
  star.className='sparkle'; star.innerHTML=ico('glint');
  star.style.left=x+'px'; star.style.top=y+'px';
  photo.append(star);
  star.addEventListener('animationend',()=>star.remove(),{once:true});
  window.removeEventListener('scroll',sparkle);
}
if(allowSparkle) window.addEventListener('scroll',sparkle,{passive:true});
showGallery();
$('#feature-content').innerHTML=productInfo(0,true);
$('.guide-sizes').innerHTML=sizes.map(s=>`<span>${s}</span>`).join('');
$('.footer-contact').innerHTML=contact();
showGrid(); updateCounts(); route();
