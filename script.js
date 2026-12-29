// Core navigation and page behaviour must remain available even if optional CDNs fail.
const menu = document.querySelector(".menu");
const nav = document.querySelector(".nav");

menu?.addEventListener("click", () => {
  const open = nav?.classList.toggle("open") ?? false;
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "×" : "☰";
});

nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menu?.setAttribute("aria-expanded", "false");
  if (menu) menu.textContent = "☰";
}));

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

const requestedService = new URLSearchParams(location.search).get("service");
if (requestedService) {
  const serviceSelect = document.querySelector('select[name="service"]');
  if (serviceSelect) {
    const match = [...serviceSelect.options].find(
      (option) => option.textContent.trim().toLowerCase() === requestedService.trim().toLowerCase()
    );
    if (match) serviceSelect.value = match.value;
  }
}

// React is loaded only on the homepage, and failure cannot break navigation/forms.
async function mountRoiCalculator() {
  const mount = document.getElementById("roi-calculator");
  if (!mount) return;
  try {
    const [ReactModule, ReactDomModule] = await Promise.all([
      import("https://esm.sh/react@18.3.1"),
      import("https://esm.sh/react-dom@18.3.1/client")
    ]);
    const React = ReactModule.default;
    const createRoot = ReactDomModule.createRoot;
    function RoiCalculator() {
      const [jobs, setJobs] = React.useState(120);
      const [minutes, setMinutes] = React.useState(8);
      const [hourValue, setHourValue] = React.useState(250);
      const monthlyHours = jobs * minutes / 60;
      const monthlyValue = monthlyHours * hourValue;
      const money = (value) => new Intl.NumberFormat("en-IN", {
        style: "currency", currency: "INR", maximumFractionDigits: 0
      }).format(value);
      const controls = [
        ["Jobs / enquiries handled each month", jobs, setJobs, 10, 1000, 10],
        ["Minutes of manual admin per job", minutes, setMinutes, 1, 60, 1],
        ["Estimated value of one work hour (₹)", hourValue, setHourValue, 50, 2000, 50]
      ];
      return React.createElement("div", { className: "roi-grid" },
        React.createElement("div", { className: "roi-controls" },
          ...controls.map(([label, value, setter, min, max, step]) =>
            React.createElement("div", { className: "roi-control", key: label },
              React.createElement("label", null,
                React.createElement("span", null, label),
                React.createElement("b", null, value.toLocaleString("en-IN"))
              ),
              React.createElement("input", {
                type: "range", min, max, step, value,
                "aria-label": label,
                onChange: (event) => setter(Number(event.target.value))
              })
            )
          )
        ),
        React.createElement("div", { className: "roi-results" },
          React.createElement("small", null, "ESTIMATED MONTHLY ADMIN TIME"),
          React.createElement("strong", null, monthlyHours.toFixed(1) + " hrs"),
          React.createElement("p", null, "Illustrative labour value at your inputs: " + money(monthlyValue) + " per month."),
          React.createElement("p", { className: "roi-disclaimer" },
            "This estimates time currently spent, not guaranteed recoverable savings. Actual results depend on process redesign, adoption and implementation."
          )
        )
      );
    }
    createRoot(mount).render(React.createElement(RoiCalculator));
  } catch (error) {
    console.warn("ROI calculator unavailable; the rest of the site remains functional.", error);
    mount.textContent = "The estimator is temporarily unavailable. You can still contact us to discuss your workflow.";
  }
}
void mountRoiCalculator();

// Three.js is requested only on pages with the hero canvas.
async function mountHeroVisual() {
  const canvas = document.getElementById("hero-visual");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let renderer;
  try {
    const THREE = await import("https://esm.sh/three@0.170.0");
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 8);
    const group = new THREE.Group();
    scene.add(group);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({
        color: 0x8da8ff, metalness: 0.72, roughness: 0.24,
        wireframe: true, transparent: true, opacity: 0.78
      })
    );
    group.add(core);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.75 + i * 0.38, 0.006, 8, 180),
        new THREE.MeshBasicMaterial({ color: 0x9db5ff, transparent: true, opacity: 0.5 })
      );
      ring.rotation.set(0.6 + i * 0.55, 0.3 + i * 0.3, 0.2);
      group.add(ring);
    }
    const points = [];
    for (let i = 0; i < 44; i++) {
      points.push(new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 3.4,
        (Math.random() - 0.5) * 1.5
      ));
    }
    group.add(new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.PointsMaterial({ color: 0xc5d2ff, size: 0.035, transparent: true, opacity: 0.8 })
    ));
    scene.add(new THREE.HemisphereLight(0xc9d8ff, 0x24365f, 2));
    const light = new THREE.PointLight(0x7897ff, 35, 20);
    light.position.set(2, 3, 5);
    scene.add(light);

    let frame = 0;
    let raf = 0;
    let running = false;
    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const animate = () => {
      if (running) return;
      running = true;
      const tick = () => {
        if (document.hidden) { running = false; return; }
        raf = requestAnimationFrame(tick);
        frame += 0.003;
        group.rotation.y = frame * 0.35;
        group.rotation.x = Math.sin(frame * 0.45) * 0.12;
        core.rotation.z = frame * 0.18;
        renderer.render(scene, camera);
      };
      tick();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    animate();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
      } else animate();
    });
    window.addEventListener("pagehide", () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.dispose();
    }, { once: true });
  } catch (error) {
    console.warn("3D hero visual unavailable; CSS hero artwork remains visible.", error);
    renderer?.dispose();
  }
}
void mountHeroVisual();

// Supabase is loaded only when an enquiry form exists. A CDN failure leaves WhatsApp available.
async function initialiseLeadForms() {
  const forms = [...document.querySelectorAll(".lead-form")];
  if (!forms.length) return;
  let supabase = null;
  try {
    const [{ createClient }, config] = await Promise.all([
      import("https://esm.sh/@supabase/supabase-js@2"),
      import("./supabase-config.js")
    ]);
    const configured = config.SUPABASE_URL.startsWith("https://") &&
      config.SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_");
    if (configured) supabase = createClient(config.SUPABASE_URL, config.SUPABASE_PUBLISHABLE_KEY);
  } catch (error) {
    console.error("Enquiry form service could not be loaded.", error);
  }

  forms.forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form).entries());
    data.source = "powar-pixel-labs-website";
    if (!data.name?.trim() || !data.service) {
      status.textContent = "Please add your name and choose a service.";
      status.className = "form-status error";
      return;
    }
    if (!supabase) {
      status.textContent = "The enquiry form is temporarily unavailable. Please use WhatsApp or email.";
      status.className = "form-status error";
      return;
    }
    button.disabled = true;
    button.textContent = "Sending enquiry…";
    status.textContent = "Sending…";
    status.className = "form-status";
    try {
      const { error } = await supabase.from("leads").insert([data]);
      if (error) throw error;
      form.reset();
      status.textContent = "Thank you. Your enquiry has been received.";
      status.className = "form-status success";
    } catch (error) {
      console.error("Lead submission failed.", error);
      status.textContent = "We couldn't submit this enquiry. Please try again or contact us on WhatsApp.";
      status.className = "form-status error";
    } finally {
      button.disabled = false;
      button.textContent = "Send enquiry ↗";
    }
  }));
}
void initialiseLeadForms();
