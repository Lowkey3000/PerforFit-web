"use client";

import { useEffect, useRef } from "react";

const features = [
  {
    icon: "🧠",
    title: "IA Personalizada",
    desc: "Llama 3.1 analiza tu historial real y genera planes adaptativos cada semana.",
    tag: "Ollama Local",
    highlight: true,
  },
  {
    icon: "📊",
    title: "Medidas Corporales",
    desc: "Registra peso, grasa, masa muscular y observa tu progreso con gráficos detallados.",
  },
  {
    icon: "🏋️",
    title: "Rutinas & Ejercicios",
    desc: "Biblioteca completa de ejercicios con seguimiento de series, reps y cargas.",
  },
  {
    icon: "🔐",
    title: "Auth con JWT",
    desc: "Autenticación segura con tokens JWT. Cada usuario tiene su perfil y objetivos únicos.",
  },
  {
    icon: "📈",
    title: "Historial de Entrenos",
    desc: "Registro completo de cada sesión. La IA aprende de tu historial para mejorar tu plan.",
  },
  {
    icon: "⚡",
    title: "Dale impulso a tu progreso",
    desc: "PerforFit es tu compañero de entrenamiento inteligente, diseñado para llevarte al siguiente nivel. Con IA local que aprende de ti, planes personalizados y seguimiento detallado, es como tener un entrenador personal en tu bolsillo. Sin distracciones, sin complicaciones. Solo tú, tu progreso y la IA más avanzada.",
    tag: "PERFORFIT",
  },
];

const stats = [
  { id: "s-ejercicios", target: 200, suffix: "+", label: "Ejercicios" },
  { id: "s-usuarios", target: 1200, suffix: "+", label: "Usuarios Activos" },
  { id: "s-precision", target: 94, suffix: "%", label: "Precisión IA" },
  { id: "s-endpoints", target: 48, suffix: "", label: "Endpoints API" },
];

export default function Features() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animId: number;
    let THREE: any;

    async function init() {
      // @ts-ignore
      THREE = (await import("three")).default ?? (await import("three"));

      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, container.clientWidth / 340, 0.1, 100);
      camera.position.set(0, 0, 5);

      function resize() {
        const w = container!.clientWidth;
        renderer.setSize(w, 340);
        camera.aspect = w / 340;
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener("resize", resize);

      // Particles
      const count = 180;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const c1 = new THREE.Color("#C8F135");
      const c2 = new THREE.Color("#3a4a0a");
      const cg = new THREE.Color("#333");
      for (let i = 0; i < count; i++) {
        positions[i * 3]     = (Math.random() - 0.5) * 14;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
        const t = Math.random();
        const c = t > 0.7 ? c1 : t > 0.3 ? c2 : cg;
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const pMat = new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      // Bar chart 3D
      const barGroup = new THREE.Group();
      const barData = [0.3, 0.5, 0.4, 0.8, 0.6, 0.9, 0.7, 1.0, 0.85, 0.95, 0.88, 1.1];
      barData.forEach((h, i) => {
        const geo = new THREE.BoxGeometry(0.18, h, 0.18);
        const hi = h > 0.8;
        const mat = new THREE.MeshPhongMaterial({
          color: hi ? 0xC8F135 : 0x2a3a05,
          emissive: hi ? 0x4a5a00 : 0x111800,
          shininess: hi ? 80 : 20,
          transparent: true,
          opacity: hi ? 0.95 : 0.7,
        });
        const bar = new THREE.Mesh(geo, mat);
        bar.position.set((i - barData.length / 2) * 0.28, h / 2 - 1.2, 0);
        (bar as any).userData = { phase: Math.random() * Math.PI * 2 };
        barGroup.add(bar);
      });
      barGroup.position.set(0, -0.5, -1);
      scene.add(barGroup);

      // Helix
      const helixGroup = new THREE.Group();
      for (let i = 0; i < 40; i++) {
        const t = i / 40;
        const angle = t * Math.PI * 4;
        const y = (t - 0.5) * 5;
        [1, -1].forEach((side, si) => {
          const geo = new THREE.SphereGeometry(0.05, 6, 6);
          const mat = new THREE.MeshPhongMaterial({
            color: si === 0 ? 0xC8F135 : 0x4a5a0a,
            emissive: si === 0 ? 0x3a4a00 : 0x1a2a00,
            transparent: true, opacity: 0.7,
          });
          const sphere = new THREE.Mesh(geo, mat);
          sphere.position.set(
            Math.cos(angle + side * Math.PI * 0.5) * 0.6,
            y,
            Math.sin(angle + side * Math.PI * 0.5) * 0.6
          );
          helixGroup.add(sphere);
        });
      }
      helixGroup.position.set(3.5, 0, -2);
      helixGroup.scale.set(0.8, 0.5, 0.8);
      scene.add(helixGroup);

      // Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.3));
      const dir = new THREE.DirectionalLight(0xC8F135, 1.2);
      dir.position.set(2, 4, 3);
      scene.add(dir);
      const pt = new THREE.PointLight(0xC8F135, 1.5, 8);
      pt.position.set(-2, 1, 2);
      scene.add(pt);

      let mx = 0, my = 0;
      const onMouse = (e: MouseEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = -(e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("mousemove", onMouse);

      function animate(t: number) {
        animId = requestAnimationFrame(animate);
        const time = t * 0.001;
        particles.rotation.y = time * 0.04;
        particles.rotation.x = time * 0.01;
        barGroup.rotation.y = Math.sin(time * 0.3) * 0.15 + mx * 0.08;
        barGroup.rotation.x = my * 0.05;
        barGroup.children.forEach((bar) => {
          const phase = (bar as any).userData.phase;
          bar.scale.y = 1 + Math.sin(time * 1.5 + phase) * 0.04;
        });
        helixGroup.rotation.y = time * 0.5;
        helixGroup.position.y = Math.sin(time * 0.4) * 0.2;
        camera.position.x += (mx * 0.3 - camera.position.x) * 0.05;
        camera.position.y += (my * 0.2 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      }
      animate(0);

      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("mousemove", onMouse);
        renderer.dispose();
      };
    }

    const cleanup = init();
    return () => { cleanup.then((fn) => fn && fn()); };
  }, []);

  // Counter animation
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          stats.forEach(({ id, target, suffix }) => {
            const el = document.getElementById(id);
            if (!el) return;
            let start: number | null = null;
            const step = (ts: number) => {
              if (!start) start = ts;
              const p = Math.min((ts - start) / 1800, 1);
              el.textContent = Math.round(p * p * target) + suffix;
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    const el = document.getElementById("features-stats");
    if (el) obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="features" className="py-24">

      {/* Header */}
      <div className="px-6 md:px-10 max-w-5xl mx-auto mb-0">
        <p className="text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] mb-3">Funcionalidades</p>
        <h2 className="font-['Bebas_Neue'] text-[clamp(36px,5vw,52px)] leading-[.95] tracking-wide text-[#F0EDE6] mb-3">
          TODO LO QUE<br />NECESITAS
        </h2>
        <p className="text-[#777570] text-[15px] leading-[1.6] max-w-[440px] mb-12">
          Para atletas exigentes que buscan resultados reales. Sin distracciones, sin complicaciones. Solo tú, tu progreso y la IA más avanzada.
        </p>
      </div>

      {/* Three.js canvas */}
      <div ref={containerRef} className="relative w-full h-[340px] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,transparent_40%,#090909_100%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none bg-gradient-to-t from-[#090909] to-transparent" />
      </div>

      {/* Stats */}
      <div id="features-stats" className="flex gap-8 flex-wrap px-6 md:px-10 max-w-5xl mx-auto py-6">
        {stats.map((s) => (
          <div key={s.id} className="flex flex-col">
            <span id={s.id} className="font-['Bebas_Neue'] text-[32px] text-[#C8F135] leading-none">0{s.suffix}</span>
            <span className="text-[11px] text-[#444] uppercase tracking-[1px] mt-[2px]">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Cards grid */}
      <div className="px-6 md:px-10 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.07] border border-white/[0.07] rounded-xl overflow-hidden">
          {features.map((f) => (
            <div
              key={f.title}
              className={`p-7 transition-colors duration-200 group relative overflow-hidden cursor-default ${
                f.highlight ? "bg-[#C8F135]/[0.07] hover:bg-[#C8F135]/[0.13]" : "bg-[#111] hover:bg-[#161616]"
              }`}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(200,241,53,0.06)_0%,transparent_65%)]" />
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-base mb-4 ${
                f.highlight ? "bg-[#C8F135]/10 border border-[#C8F135]/35" : "bg-[#161616] border border-white/[0.07]"
              }`}>
                {f.icon}
              </div>
              <h3 className="text-[14px] font-semibold text-[#F0EDE6] mb-1">{f.title}</h3>
              <p className="text-[13px] text-[#777570] leading-[1.6]">{f.desc}</p>
              {f.tag && (
                <span className="mt-3 inline-block text-[10px] tracking-[1px] uppercase text-[#C8F135] border border-[#C8F135]/35 bg-[#C8F135]/10 px-2 py-[2px] rounded">
                  {f.tag}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}