'use client';

import { startTransition, useEffect, useRef, useState, type ReactNode, type PointerEvent, type KeyboardEvent, ViewTransition } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { productImage } from '@/data/products';
import { finishes } from '@/data/finishes';
import { ProductImage } from './product-image';

const swatchColors: Record<string,string> = {
  'Jet Black Aluminum':'#222', 'Rose Gold Aluminum':'#c6a194', 'Silver Aluminum':'#c4c6c9', 'Natural Titanium':'#a69b8d',
  'Midnight Aluminum':'#303440', 'Starlight Aluminum':'#eee4d4', 'Phantom Black':'#282828', 'Bora Purple':'#ab91cb', Graphite:'#49494d', Cream:'#f0e7ce',
  Midnight:'#303440', Starlight:'#eee4d4', Ultramarine:'#797bd3', 'Sky Blue':'#becfdd',
  'Cobalt Violet':'#77718c', 'Amber Yellow':'#f6e7a5', 'Marble Gray':'#b8b9bb', 'Jade Green':'#81a898',
};

interface ProductGalleryProps { image?: string; id: string; name: string; views: readonly string[]; children: ReactNode; action: ReactNode }

export function ProductGallery({ id, name, views, children, action, image }: ProductGalleryProps) {
  const [view, setView] = useState(0);
  const [finish,setFinish]=useState(Object.keys(finishes[id]??{})[0]);
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const panel = useRef<HTMLButtonElement>(null);
  const point = useRef({ x: 50, y: 50 });
  const photos = [{label:'Product overview', src:image??productImage(id)}];
  views.forEach((label,i) => {
    const src = '/products/' + id + '-' + (i + 2) + '.webp';
    if (src === photos[0].src || (['iphone-15', 'iphone-16'].includes(id) && label === 'Colour lineup')) return;
    if (Object.values(finishes[id] ?? {}).includes(src)) return;
    if (/finish|lineup|front and side|rear and side|product portrait|open display|cobalt violet|amber yellow|front and rear design/i.test(label)) {
      photos.push({label, src});
    }
  });
  const finishStart = photos.length;
  const finishNames = Object.keys(finishes[id] ?? {});
  photos.push(...finishNames.map(label => ({label, src: finishes[id][label]})));
  const labels = photos.map(photo => photo.label);
  const [limit, setLimit] = useState(1);
  useEffect(() => {
    const button = panel.current;
    const image = button?.querySelector('img');
    if (!button || !image) return;
    function measure() {
      if (!image || !image.naturalWidth) return;
      const style = getComputedStyle(image);
      const width = image.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const height = image.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const fit = Math.min(1, width / image.naturalWidth, height / image.naturalHeight);
      setLimit(Math.max(1, Math.min(2.35, 1 / (fit * window.devicePixelRatio))));
    }
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    image.addEventListener('load', measure);
    measure();
    return () => { observer.disconnect(); image.removeEventListener('load', measure); };
  }, [id, view]);
  function position(x: number, y: number) {
    point.current = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    panel.current?.style.setProperty('--zoom-origin', point.current.x + '% ' + point.current.y + '%');
  }
  function track(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse' && !pinned) return;
    const rect = event.currentTarget.getBoundingClientRect();
    position((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
  }
  function keydown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') { setPinned(false); setHover(false); return; }
    if (!pinned || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    position(point.current.x + (event.key === 'ArrowRight' ? 12 : event.key === 'ArrowLeft' ? -12 : 0),
      point.current.y + (event.key === 'ArrowDown' ? 12 : event.key === 'ArrowUp' ? -12 : 0));
  }
  return <div className="detail-grid"><div>
    <button ref={panel} type="button" className="gallery-main zoom-panel" disabled={limit <= 1.01} data-zoom={limit > 1.01 && (pinned || hover)} style={{'--native-zoom': limit} as React.CSSProperties} aria-pressed={pinned}
      aria-label={'Zoom ' + name + ', ' + labels[view]} aria-describedby="zoom-help"
      onPointerEnter={event => setHover(event.pointerType === 'mouse')} onPointerLeave={() => setHover(false)}
      onPointerMove={track} onPointerDown={event => {if(event.pointerType === 'touch') {
        const r=event.currentTarget.getBoundingClientRect(); position((event.clientX-r.left)/r.width*100,(event.clientY-r.top)/r.height*100);
      }}} onClick={() => { setPinned(!pinned); setHover(false); }} onKeyDown={keydown}
      onBlur={() => {setPinned(false);setHover(false);}}>
      <ViewTransition key={view} enter="photo-in" exit="photo-out">
        <ProductImage id={id} alt={name + ' — ' + labels[view]} sizes="(max-width:800px) 180vw, 1100px" view={view} src={photos[view].src} original shared={view === 0} priority={view === 0}/>
      </ViewTransition>
      {limit > 1.01 && <span className="zoom-icon">{pinned || hover ? <ZoomOut/> : <ZoomIn/>}</span>}
    </button>
    <p id="zoom-help" className="sr-only">Hover to magnify. Tap a detail or press Enter to lock zoom. Arrow keys pan. Escape closes zoom.</p>
    {finishStart > 1 && <div className="gallery-views" role="group" aria-label="Product photos">
      {labels.slice(0,finishStart).map((label,index) => <button type="button" key={label} aria-label={label} aria-pressed={index === view}
        onClick={() => {setPinned(false);setHover(false);position(50,50);startTransition(() => setView(index));}}>
        <ProductImage id={id} alt="" view={index} src={photos[index].src} sizes="124px"/>
      </button>)}
    </div>}
  </div><div className="detail-info">{children}
    {finishNames.length > 0 && <fieldset className="variant-buttons"><legend>Finish</legend><input type="hidden" name="finish" form={"bag-"+id} value={finish}/>
      {finishNames.map((finishName,i) => <button type="button" key={finishName} aria-pressed={finish===finishNames[i]}
        onClick={() => { setPinned(false); setHover(false); position(50,50); setView(finishStart+i);setFinish(finishName); }}>
        <i aria-hidden="true" style={{background:swatchColors[finishName] ?? finishName}}/>{finishName}
      </button>)}
    </fieldset>}
    {action}</div></div>;
}
