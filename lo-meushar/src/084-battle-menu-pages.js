
/* Menu pages retain original buttons and action handlers; navigation never consumes a turn. */
function pageBattleButtons25(host,buttons,back,size){
 let page=0;
 function draw(){
  const pages=Math.max(1,Math.ceil(buttons.length/size));page=Math.max(0,Math.min(page,pages-1));
  host.innerHTML='';host.classList.add('b25-paged');
  const list=document.createElement('div');list.className='b25-options';
  buttons.slice(page*size,(page+1)*size).forEach(b=>list.appendChild(b));host.appendChild(list);
  if(pages>1){
   const nav=document.createElement('div');nav.className='b25-pages';nav.setAttribute('aria-label','עמודי אפשרויות');
   const make=(text,step,disabled)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.addEventListener('click',()=>{page+=step;draw();});return b;};
   const label=document.createElement('span');label.textContent=(page+1)+' / '+pages;label.setAttribute('aria-live','polite');
   nav.appendChild(make('הקודם',-1,page===0));nav.appendChild(label);nav.appendChild(make('הבא',1,page===pages-1));host.appendChild(nav);
  }
  if(back){back.classList.add('b25-back');host.appendChild(back);}
  scheduleBattleLayout();
 }
 draw();
}

