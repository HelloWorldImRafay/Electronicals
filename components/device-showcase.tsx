'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '@/data/products';
import { phoneStories } from '@/data/phone-stories';
import { CompareButton } from './compare-button';

interface DeviceShowcaseProps { devices: Product[] }

export function DeviceShowcase({ devices }: DeviceShowcaseProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!playing || interacting) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % devices.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing, interacting, devices.length]);

  return <section className="showcase" aria-label="Featured phones" aria-roledescription="carousel">
    <div className="showcase-stage showcase-carousel">
      {devices.map((device, position) => <div key={device.id} className="showcase-slide" data-brand={device.brand} data-active={index === position}
        inert={index !== position} aria-hidden={index !== position}
        onFocusCapture={() => setPlaying(false)}>
        <div className="showcase-info">
          <h1>{device.name}</h1>
          <p>{({ Apple: 'Built for Apple Intelligence.', Samsung: 'Galaxy AI is here.', Xiaomi: 'Lens to legend.' })[device.brand]}</p>
          <div className="showcase-actions" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}>
            <Link href={'/products/' + device.id} className="button button-primary">Explore device</Link>
            <CompareButton id={device.id} name={device.name}/>
          </div>
        </div>
        <div className="showcase-photo"><Image fill preload={position === 0} loading={position ? 'eager' : undefined}
          sizes="(max-width:700px) 100vw, (max-width:1450px) 62vw, 950px"
          src={device.id === 'iphone-16' ? '/products/iphone-16-ultramarine.webp' : device.id === 'xiaomi-14' ? '/features/xiaomi-14-cutout-d0345eb7.webp' : '/products/' + device.id + '.webp'}
          alt={device.id === 'iphone-16' ? 'iPhone 16 in ultramarine' : phoneStories[device.id].alt}/></div>
      </div>)}
      <div className="slider-controls" role="group" aria-label="Slideshow controls">
        {devices.map((device, position) => <button key={device.id} className="slide-dot" type="button"
          aria-label={'Show ' + device.name} aria-pressed={position === index}
          onClick={() => { setPlaying(false); setIndex(position); }} />)}
        <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={16}/> : <Play size={16}/>}
        </button>
      </div>
    </div>
  </section>;
}
