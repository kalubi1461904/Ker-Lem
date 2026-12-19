import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei';
import { ArrowDown, ArrowUpRight, Menu, X, Leaf, Sparkles, Heart, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const BASE = '/Ker-Lem/assets/';
const MODEL = BASE + 'ker-lem-miel-pur-500g.glb';
const img = {
  logo: BASE + 'ker-lem-wordmark.webp',
  bee: BASE + 'bee-emblem.webp',
  hero: BASE + 'hero-honey-splash.webp',
  woman: BASE + 'woman-ritual.webp',
  athlete: BASE + 'athlete.webp',
  family: BASE + 'family.webp',
  natural: BASE + 'natural-honey.webp',
  jar: BASE + 'product-packshot.webp',
  pour: BASE + 'honey-pour.webp',
  welcome: BASE + 'brand-board.webp'
};
const preloadImages = [img.logo, img.bee, img.hero, img.woman, img.athlete, img.family, img.natural, img.jar, img.pour, img.welcome];

function JarModel({ open, onReady }: { open: boolean; onReady: () => void }) {
  const { scene } = useGLTF(MODEL);
  const model = useMemo(() => {
    const copy = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(copy);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    copy.position.sub(center);
    copy.scale.setScalar(2.55 / Math.max(size.y, 0.001));
    return copy;
  }, [scene]);
  const lid = useMemo(() => model.getObjectByName('Walnut wooden lid') || model.getObjectByName('Walnut wooden lid_0'), [model]);
  const lidHomeY = useMemo(() => lid?.position.y ?? 0, [lid]);
  useEffect(() => {
    onReady();
  }, [onReady]);
  useEffect(() => {
    if (!lid) return;
    gsap.to(lid.rotation, {
      x: open ? -1.12 : 0,
      y: open ? 0.18 : 0,
      duration: 1.05,
      ease: 'power3.inOut',
      overwrite: true
    });
    gsap.to(lid.position, {
      y: lidHomeY + (open ? 0.22 : 0),
      duration: 1.05,
      ease: 'power3.inOut',
      overwrite: true
    });
  }, [open, lid, lidHomeY]);
  return <primitive object={model} />;
}

function ProductScene({ open, onReady }: { open: boolean; onReady: () => void }) {
  return <Canvas camera={{ position: [0, 0.25, 5.2], fov: 34 }} dpr={[1, 1.7]} gl={{ antialias: true, alpha: true }}>
    <ambientLight intensity={1.25} />
    <directionalLight position={[4, 5, 4]} intensity={2.1} />
    <spotLight position={[-4, 2, 3]} intensity={1.3} color="#f5b321" />
    <Suspense fallback={null}>
      <JarModel open={open} onReady={onReady} />
      <ContactShadows position={[0, -1.42, 0]} opacity={0.3} scale={4.5} blur={2.4} far={3} />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={1.0} maxPolarAngle={2.1} />
    </Suspense>
  </Canvas>;
}

function App() {
  const root = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(0);
  const [menu, setMenu] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [lidOpen, setLidOpen] = useState(false);
  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const update = () => setReduced(mq.matches);
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    let loaded = 0;
    const total = preloadImages.length + 1;
    const mark = () => {
      loaded += 1;
      setPct(Math.round((loaded / total) * 100));
      if (loaded === total) setLoading(false);
    };
    preloadImages.forEach((src) => {
      const image = new Image();
      image.onload = mark;
      image.onerror = mark;
      image.src = src;
    });
    fetch(MODEL).then(async (response) => {
      if (!response.ok) throw new Error('Impossible de charger le modèle 3D');
      await response.arrayBuffer();
    }).catch((error) => console.error(error)).finally(mark);
  }, []);

  useEffect(() => {
    if (loading || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' });
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.fromTo(el, { y: 35, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.85,
          scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reverse' }
        });
      });
      gsap.utils.toArray<HTMLElement>('.photo').forEach((el) => {
        gsap.fromTo(el, { scale: 1.07 }, {
          scale: 1, scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 15%', scrub: 1 }
        });
      });
    }, root);
    return () => ctx.revert();
  }, [loading, reduced]);

  const order = () => document.querySelector('#contact')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const nav = (id: string) => {
    setMenu(false);
    document.querySelector(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return <div ref={root}>
    {loading && <div className="loader">
      <img src={img.bee} alt="" />
      <img className="loader-logo" src={img.logo} alt="Kër Lem" />
      <img className="loader-jar" src={img.jar} alt="" />
      <p>Préparons un instant de douceur…</p>
      <div className="progress"><i style={{ width: pct + '%' }} /></div>
      <small>{pct}% — chargement des ressources</small>
    </div>}
    <header className="nav">
      <a href="#accueil"><img src={img.logo} alt="Kër Lem" /></a>
      <button className="hamb" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X /> : <Menu />}</button>
      <nav className={menu ? 'open' : ''}>
        <a onClick={() => nav('#accueil')}>Accueil</a><a onClick={() => nav('#histoire')}>Notre histoire</a>
        <a onClick={() => nav('#usages')}>Nos usages</a><a onClick={() => nav('#miel')}>Le miel</a>
        <a onClick={() => nav('#contact')}>Contact</a><button onClick={order}>Commander <ArrowUpRight size={15} /></button>
      </nav>
    </header>
    <main>
      <section id="accueil" className="hero">
        <div className="hero-bg" style={{ backgroundImage: 'url(' + img.hero + ')' }} /><div className="shade" />
        <div className="hero-copy"><span className="eyebrow light">LE MIEL PUR DE TAMBA</span>
          <h1>La douceur qui<br /><em>accompagne</em><br />chaque instant.</h1>
          <p>La chaleur du vivant, jusque dans les gestes simples de la maison.</p>
          <a className="btn cream" href="#histoire">Découvrir Kër Lem <ArrowDown size={16} /></a>
        </div><div className="hero-foot"><span>01 — LA MAISON DU QUOTIDIEN</span><span>FAIT AVEC LE VIVANT</span></div>
      </section>
      <section id="histoire" className="intro pad">
        <img className="bee reveal" src={img.bee} alt="" />
        <div className="reveal"><span className="eyebrow">UNE HISTOIRE DE TERROIR</span><h2>De la terre de<br /><em>Tambacounda</em><br />à votre maison.</h2>
          <p>Il y a la chaleur d'une terre, le rythme des saisons, le travail patient des abeilles. Et puis il y a votre table, vos recettes, vos petits instants. Kër Lem fait le lien entre les deux.</p>
          <a className="text-link" href="#miel">L'histoire derrière le pot <ArrowUpRight size={16} /></a></div>
        <aside>« La maison du quotidien »<small>NOTRE TERRITOIRE DE MARQUE</small></aside>
      </section>
      <section id="usages" className="scene"><div className="photo" style={{ backgroundImage: 'url(' + img.woman + ')' }} />
        <div className="scene-copy reveal"><span className="eyebrow">02 / LE RITUEL DU QUOTIDIEN</span><h2>Les petits gestes<br />font les <em>grands plaisirs.</em></h2>
          <p>Une touche de miel pour relever un repas, accompagner une tartine ou simplement prendre le temps de savourer.</p><small>01 — À TABLE</small></div>
      </section>
      <section id="miel" className="product pad">
        <div className="reveal"><span className="eyebrow">LE PRODUIT, SANS DÉTOUR</span><h2>Simplement<br /><em>du miel pur.</em></h2>
          <p>Une robe ambrée, une texture généreuse et le caractère d'un miel authentique de Tambacounda. Un produit à apprécier et à partager, tout simplement.</p>
          <ul><li><Leaf /> Miel pur</li><li><Sparkles /> Une matière généreuse</li><li><Heart /> À partager</li></ul>
          <button className="btn dark" onClick={order}>Découvrir le pot <ArrowUpRight size={16} /></button>
        </div>
        <div className="jar-3d-wrap reveal">
          <div className="jar-3d"><ProductScene open={lidOpen} onReady={() => setModelReady(true)} /></div>
          <button className="jar-control" onClick={() => setLidOpen(!lidOpen)} disabled={!modelReady}>
            <RotateCcw size={15} /> {lidOpen ? 'Refermer le pot' : 'Ouvrir le pot'}
          </button>
          <small>KËR LEM — MIEL PUR · MODÈLE 3D INTERACTIF</small>
        </div>
      </section>
      <section className="scene reverse"><div className="photo" style={{ backgroundImage: 'url(' + img.athlete + ')' }} />
        <div className="scene-copy reveal"><span className="eyebrow">03 / L'ÉNERGIE AU NATUREL</span><h2>Une douceur<br />qui suit votre <em>élan.</em></h2>
          <p>Après l'effort, au réveil ou au fil de la journée : le miel trouve sa place dans vos habitudes.</p><small>02 — EN MOUVEMENT</small></div>
      </section>
      <section className="honey"><img src={img.pour} alt="Miel doré en train de couler" /><div className="reveal"><span className="eyebrow light">L'OR LIQUIDE</span><h2>La matière<br />à l'état <em>pur.</em></h2><p>Une couleur ambrée, une coulée lente, une générosité qui se voit.</p></div></section>
      <section className="scene"><div className="photo" style={{ backgroundImage: 'url(' + img.family + ')' }} />
        <div className="scene-copy reveal"><span className="eyebrow">04 / LE GOÛT DU PARTAGE</span><h2>Ce qui est bon<br />est fait pour <em>se partager.</em></h2>
          <p>En cuisine, au petit-déjeuner ou au goûter, Kër Lem accompagne les moments que l'on aime retrouver.</p><small>03 — ENSEMBLE</small></div>
      </section>
      <section className="natural pad"><img className="photo reveal" src={img.natural} alt="Miel naturel Kër Lem" />
        <div className="reveal"><span className="eyebrow">05 / UNE RICHESSE NATURELLE</span><h2>Le goût des<br /><em>bonnes choses.</em></h2>
          <p>Prendre le temps. Ouvrir le pot. Laisser le miel couler. Les plaisirs les plus simples sont souvent les plus précieux.</p>
          <a className="text-link" href="#contact">Un instant Kër Lem <ArrowUpRight size={16} /></a></div>
      </section>
      <section className="welcome" style={{ backgroundImage: 'linear-gradient(90deg,rgba(38,24,12,.78),rgba(38,24,12,.05)),url(' + img.hero + ')' }}>
        <div className="reveal"><span className="eyebrow light">KËR LEM — LA MAISON DU QUOTIDIEN</span><h2>Bienvenue<br />chez <em>Kër Lem.</em></h2>
          <p>Le miel pur de Tambacounda, au cœur de votre quotidien.</p><button className="btn cream" onClick={order}>Découvrir nos produits <ArrowUpRight size={16} /></button></div>
      </section>
      <section id="contact" className="contact pad"><img src={img.bee} alt="" /><span className="eyebrow">UN MOMENT À PARTAGER</span>
        <h2>Faisons entrer<br /><em>un peu de douceur.</em></h2><p>Une question, une envie, une commande ? Parlons-en.</p>
        <button className="btn dark" onClick={order}>Nous contacter <ArrowUpRight size={16} /></button></section>
    </main>
    <footer><img src={img.logo} alt="Kër Lem" /><span>Le miel comme il devrait être.</span><a href="#accueil">Retour en haut ↑</a>
      <small>© {new Date().getFullYear()} Kër Lem. La maison du quotidien.</small></footer>
  </div>;
}

useGLTF.preload(MODEL);
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
