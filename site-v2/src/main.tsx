import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Menu, X, Leaf, Heart, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const ASSET = '/Ker-Lem/assets/';
const media = {
  logo: ASSET + 'ker-lem-wordmark.webp',
  bee: ASSET + 'bee-emblem.webp',
  hero: ASSET + 'hero-honey-splash.webp',
  woman: ASSET + 'woman-ritual.webp',
  athlete: ASSET + 'athlete.webp',
  family: ASSET + 'family.webp',
  honey: ASSET + 'natural-honey.webp',
  jar: ASSET + 'product-packshot.webp',
  pour: ASSET + 'honey-pour.webp',
  board: ASSET + 'brand-board.webp'
};
const assets = Object.values(media);

function App() {
  const page = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [activeChapter, setActiveChapter] = useState('home');

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    let done = 0;
    const finish = () => {
      done += 1;
      setProgress(Math.round(done / assets.length * 100));
      if (done === assets.length) setLoading(false);
    };
    assets.forEach((src) => {
      const image = new Image();
      image.onload = finish;
      image.onerror = finish;
      image.src = src;
    });
  }, []);

  useEffect(() => {
    if (loading || reduceMotion) return;
    const context = gsap.context(() => {
      gsap.from('.hero-kicker, .hero-title, .hero-copy, .hero-actions', {
        y: 34, opacity: 0, duration: 1, stagger: 0.13, ease: 'power3.out'
      });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.fromTo(element, { y: 48, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true }
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((element) => {
        const amount = Number(element.dataset.parallax || 16);
        gsap.fromTo(element, { yPercent: -amount / 2 }, {
          yPercent: amount / 2, ease: 'none',
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });
      gsap.to('.hero-image', {
        yPercent: 18, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.scroll-progress span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
      });
    }, page);
    return () => context.revert();
  }, [loading, reduceMotion]);

  useEffect(() => {
    const targets = ['home', 'story', 'moments', 'product', 'contact'];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveChapter(entry.target.id); });
    }, { rootMargin: '-38% 0px -48% 0px', threshold: 0 });
    targets.forEach((id) => { const node = document.getElementById(id); if (node) observer.observe(node); });
    return () => observer.disconnect();
  }, [loading]);

  const go = (selector: string) => {
    setMenuOpen(false);
    document.querySelector(selector)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const contact = () => go('#contact');

  return <div ref={page} className="site-shell">
    <div className="scroll-progress"><span /></div>
    {loading && <div className="preloader">
      <img src={media.bee} alt="" />
      <img className="preloader-logo" src={media.logo} alt="Kër Lem" />
      <p>La douceur prend forme…</p>
      <div className="loader-track"><span style={{ width: progress + '%' }} /></div>
      <small>{progress}% · CHARGEMENT DES IMAGES</small>
    </div>}

    <header className="header">
      <a className="brand" href="#home" aria-label="Kër Lem, accueil"><img src={media.logo} alt="Kër Lem" /></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu">{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'navigation is-open' : 'navigation'}>
        <a onClick={() => go('#home')}>Accueil</a>
        <a onClick={() => go('#story')}>Notre histoire</a>
        <a onClick={() => go('#moments')}>Au quotidien</a>
        <a onClick={() => go('#product')}>Notre miel</a>
        <button className="nav-cta" onClick={contact}>Nous contacter <ArrowUpRight size={15}/></button>
      </nav>
    </header>

    <aside className="chapter-rail" aria-label="Navigation des chapitres">{[['home','01'],['story','02'],['moments','03'],['product','04'],['contact','05']].map(([id,n]) => <button key={id} className={activeChapter===id?'is-active':''} onClick={() => go('#'+id)} aria-label={'Aller à la section '+n}><span>{n}</span></button>)}</aside>
    <main>
      <section id="home" className="hero">
        <div className="hero-image" style={{backgroundImage: `url(${media.hero})`}} />
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="eyebrow hero-kicker">MIEL PUR DE TAMBA · SÉNÉGAL</span>
          <h1 className="hero-title">La douceur<br/>qui habite <i>la maison.</i></h1>
          <p className="hero-copy">Un miel généreux, une terre vivante, mille façons de savourer les petits instants.</p>
          <div className="hero-actions"><button className="button button-light" onClick={() => go('#story')}>Explorer Kër Lem <ArrowDown size={16}/></button><span>01 / 05 — LA MAISON DU QUOTIDIEN</span></div>
        </div>
        <div className="hero-side-note">LE GOÛT DES CHOSES SIMPLES</div>
      </section>

      <section id="story" className="story section-pad">
        <div className="story-mark" data-reveal><img src={media.bee} alt="" /><span>UNE HISTOIRE<br/>DE TERROIR</span></div>
        <div className="story-main" data-reveal><span className="eyebrow">DE TAMBA À VOTRE MAISON</span><h2>Une terre.<br/>Des abeilles.<br/><i>Une douceur.</i></h2></div>
        <div className="story-aside" data-reveal><p>De la chaleur de Tambacounda au cœur de vos habitudes, Kër Lem célèbre un miel pur et les gestes simples qui rassemblent.</p><a className="under-link" href="#product">Rencontrer notre miel <ArrowUpRight size={16}/></a></div>
      </section>

      <section className="image-story editorial-photo">
        <div className="image-story-photo" data-parallax="20" style={{backgroundImage:`url(${media.woman})`}} />
        <div className="image-story-card" data-reveal><span className="eyebrow">LE RITUEL DU QUOTIDIEN</span><h2>Le plaisir<br/>des petits <i>gestes.</i></h2><p>Sur une tartine, dans une recette ou à la cuillère : chacun a sa façon de retrouver la douceur.</p><span className="index">01 — À TABLE</span></div>
      </section>

      <section id="moments" className="moments section-pad">
        <div className="section-heading" data-reveal><span className="eyebrow">KËR LEM VOUS ACCOMPAGNE</span><h2>La douceur a<br/><i>plusieurs visages.</i></h2><p>Du premier instant du matin aux moments partagés, le miel trouve naturellement sa place.</p></div>
        <div className="moment-grid">
          <article className="moment-card moment-large" data-reveal><div className="moment-photo"><img src={media.athlete} alt="Un moment après l'effort" loading="lazy"/></div><span>02 / EN MOUVEMENT</span><h3>Suivre votre élan.</h3></article>
          <article className="moment-card moment-offset" data-reveal><div className="moment-photo"><img src={media.family} alt="Un moment de partage en famille" loading="lazy"/></div><span>03 / ENSEMBLE</span><h3>Partager ce qui est bon.</h3></article>
        </div>
      </section>

      <section className="honey-interlude editorial-photo" id="origin">
        <div className="honey-photo" data-parallax="24" style={{backgroundImage:`url(${media.pour})`}} />
        <div className="honey-copy" data-reveal><span className="eyebrow eyebrow-light">L'OR LIQUIDE</span><h2>La matière<br/>à l'état <i>pur.</i></h2><p>Une robe ambrée, une texture généreuse, le caractère d'un miel authentique.</p></div>
        <span className="vertical-caption">KËR LEM · MIEL PUR</span>
      </section>

      <section id="product" className="product section-pad">
        <div className="product-copy" data-reveal><span className="eyebrow">LE PRODUIT, SANS DÉTOUR</span><h2>Simplement<br/><i>du miel pur.</i></h2><p>Un miel de caractère, récolté au Sénégal et pensé pour accompagner les instants qui comptent.</p><ul><li><Leaf/> Miel pur</li><li><Sparkles/> Une matière généreuse</li><li><Heart/> À partager</li></ul><button className="button button-dark" onClick={contact}>Découvrir Kër Lem <ArrowUpRight size={16}/></button></div>
        <div className="product-visual" data-reveal><div className="product-halo" /><img src={media.jar} alt="Pot de miel pur Kër Lem 500 g" loading="lazy"/><span>500 G · MIEL PUR</span></div>
      </section>

      <section className="closing editorial-photo" id="welcome" style={{backgroundImage:`linear-gradient(90deg,rgba(34,22,13,.78),rgba(34,22,13,.18)),url(${media.board})`}}>
        <div data-reveal><span className="eyebrow eyebrow-light">KËR LEM — LA MAISON DU QUOTIDIEN</span><h2>Bienvenue<br/>chez <i>Kër Lem.</i></h2><button className="button button-light" onClick={contact}>Un instant à partager <ArrowUpRight size={16}/></button></div>
      </section>

      <section id="contact" className="contact section-pad"><img src={media.bee} alt="" data-reveal/><span className="eyebrow">UN MOMENT À PARTAGER</span><h2 data-reveal>Faisons entrer<br/><i>un peu de douceur.</i></h2><p data-reveal>Une question, une envie, une commande ? Parlons-en.</p><button className="button button-dark" onClick={() => window.location.href='mailto:contact@kerlem.sn'}>Nous écrire <ArrowUpRight size={16}/></button></section>
    </main>

    <footer className="footer"><img src={media.logo} alt="Kër Lem"/><span>Le miel comme il devrait être.</span><a href="#home">Retour en haut ↑</a><small>© {new Date().getFullYear()} Kër Lem. La maison du quotidien.</small></footer>
  </div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);