import { useEffect, useRef, useState } from 'react';

/* ── helpers ── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

function useSkillBars() {
  useEffect(() => {
    const fills = document.querySelectorAll('.skill-fill');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const w = e.target.getAttribute('data-width');
          setTimeout(() => { e.target.style.width = w + '%'; }, 200);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    fills.forEach((f) => obs.observe(f));
    return () => obs.disconnect();
  }, []);
}

/* ── Spider Web Canvas ── */
function WebCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;
    const mouse = { x: null, y: null };
    const nodes = [];
    const NUM = 60;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function makeNodes() {
      nodes.length = 0;
      for (let i = 0; i < NUM; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 2 + 1,
        });
      }
    }
    makeNodes();

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = null; mouse.y = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const MAX = 160;
      nodes.forEach((n) => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
        if (mouse.x !== null) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) { n.x += (dx / d) * 1.5; n.y += (dy / d) * 1.5; }
        }
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < MAX) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(108,99,255,${(1 - d / MAX) * 0.5})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,212,255,0.6)';
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);
  return <canvas ref={canvasRef} id="webCanvas" />;
}

/* ── Navbar ── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const sections = document.querySelectorAll('section[id]');
      const y = window.scrollY + 100;
      sections.forEach((s) => {
        if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) setActive(s.id);
      });
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    setOpen(false);
    document.body.style.overflow = '';
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  const toggleMenu = () => {
    setOpen(!open);
    document.body.style.overflow = !open ? 'hidden' : '';
  };

  const links = ['home','about','services','portfolio','skills','contact'];

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-container">
        <div className="nav-logo">
          <span className="logo-icon"><i className="fas fa-spider" /></span>
          <span className="logo-text">Spider</span>
        </div>
        <ul className={`nav-links${open ? ' open' : ''}`}>
          {links.map((l) => (
            <li key={l}>
              <button className={`nav-link${active === l ? ' active' : ''}`} onClick={() => scrollTo(l)}>
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            </li>
          ))}
        </ul>
        <button className="nav-cta" onClick={() => scrollTo('contact')}>Get Started</button>
        <button className={`hamburger${open ? ' active' : ''}`} onClick={toggleMenu} aria-label="Toggle menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}

/* ── Hero ── */
function Hero() {
  const [tagline, setTagline] = useState('');
  const full = '"Building Smart Digital Solutions for Modern Businesses"';

  useEffect(() => {
    let i = 0;
    const t = setTimeout(() => {
      const iv = setInterval(() => {
        i++;
        setTagline(full.slice(0, i));
        if (i >= full.length) clearInterval(iv);
      }, 40);
      return () => clearInterval(iv);
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: Math.random() * 4 + 2,
    dur: Math.random() * 15 + 10,
    delay: Math.random() * 10,
    color: Math.random() > 0.5 ? '#6C63FF' : '#00D4FF',
  }));

  return (
    <section className="hero" id="home">
      <WebCanvas />
      <div className="hero-particles">
        {particles.map((p) => (
          <div key={p.id} className="particle" style={{
            left: p.left + 'vw', width: p.size + 'px', height: p.size + 'px',
            animationDuration: p.dur + 's', animationDelay: p.delay + 's', background: p.color,
          }} />
        ))}
      </div>
      <div className="hero-content">
        <div className="hero-badge reveal"><i className="fas fa-bolt" /> Software &amp; Digital Solutions</div>
        <h1 className="hero-title reveal"><span className="brand-name">Spider</span></h1>
        <p className="hero-tagline reveal">{tagline}</p>
        <p className="hero-desc reveal">
          Spider helps businesses transform ideas into scalable web applications,
          AI-powered solutions, and cloud-ready products.
        </p>
        <div className="hero-buttons reveal">
          <button className="btn btn-primary" onClick={() => scrollTo('contact')}><i className="fas fa-rocket" /> Get Started</button>
          <button className="btn btn-outline" onClick={() => scrollTo('contact')}><i className="fas fa-envelope" /> Contact Us</button>
        </div>
        <div className="hero-stats reveal">
          <div className="stat"><span className="stat-num">20+</span><span className="stat-label">Projects</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-num">10+</span><span className="stat-label">Technologies</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-num">100%</span><span className="stat-label">Satisfaction</span></div>
        </div>
      </div>
      <div className="hero-scroll">
        <a href="#about" onClick={(e) => { e.preventDefault(); scrollTo('about'); }}>
          <i className="fas fa-chevron-down" />
        </a>
      </div>
    </section>
  );
}

/* ── About ── */
function About() {
  return (
    <section className="about section" id="about">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">About Us</span>
          <h2 className="section-title">Who We Are</h2>
          <p className="section-sub">Passionate developers building the future of digital business</p>
        </div>
        <div className="about-grid">
          <div className="about-visual reveal">
            <div className="about-card-main glass-card">
              <div className="about-avatar"><i className="fas fa-user-tie" /></div>
              <h3>Harish Yasvanth AV</h3>
              <p className="about-role">Founder &amp; Full-Stack Developer</p>
              <p className="about-location"><i className="fas fa-map-marker-alt" /> Avinashi, Tamil Nadu, India</p>
              <div className="about-socials">
                <a href="https://linkedin.com/in/harishyasvanth" target="_blank" rel="noreferrer" className="social-btn linkedin"><i className="fab fa-linkedin-in" /></a>
                <a href="https://github.com/Harish171262" target="_blank" rel="noreferrer" className="social-btn github"><i className="fab fa-github" /></a>
                <a href="mailto:yasvanth172005@gmail.com" className="social-btn email"><i className="fas fa-envelope" /></a>
                <a href="tel:+918438272049" className="social-btn phone"><i className="fas fa-phone" /></a>
              </div>
            </div>
          </div>
          <div className="about-content reveal">
            <h3 className="about-heading">Software Engineering Student &amp; Full-Stack Developer</h3>
            <p className="about-text">
              {"I'm Harish Yasvanth AV, the founder of Spider — a digital solutions company built on passion, precision, and cutting-edge technology. As a Software Engineering student and Full-Stack Developer, I bring a blend of academic knowledge and practical expertise to every project."}
            </p>
            <p className="about-text">
              My expertise spans <strong>React.js, Node.js, MongoDB, Java, Python, AI Integration,</strong> and <strong>Cloud Technologies</strong> — enabling me to deliver end-to-end solutions that are robust, scalable, and future-ready.
            </p>
            <div className="mission-box glass-card">
              <div className="mission-icon"><i className="fas fa-bullseye" /></div>
              <div>
                <h4>Our Mission</h4>
                <p>"To deliver innovative, reliable, and affordable digital solutions that help businesses grow."</p>
              </div>
            </div>
            <div className="about-tech-tags">
              {['React.js','Node.js','MongoDB','Java','Python','AI Integration','Cloud','Docker'].map((t) => (
                <span key={t} className="tech-tag">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Services ── */
const services = [
  { icon: 'fas fa-code', title: 'Web Development', desc: 'Modern, fast, and responsive websites built with the latest technologies. From landing pages to complex web portals.', grad: 'linear-gradient(135deg,#6C63FF,#9b94ff)' },
  { icon: 'fas fa-robot', title: 'AI Chatbot Development', desc: 'Intelligent chatbots powered by cutting-edge AI models like Gemini to automate customer support and business workflows.', grad: 'linear-gradient(135deg,#00D4FF,#0099bb)' },
  { icon: 'fas fa-palette', title: 'UI/UX Design', desc: 'Beautiful, intuitive interfaces designed with user experience at the core. Wireframes, prototypes, and pixel-perfect designs.', grad: 'linear-gradient(135deg,#FF6584,#cc4466)' },
  { icon: 'fas fa-cloud', title: 'Cloud Deployment', desc: 'Seamless deployment on AWS, Azure, and GCP. Scalable infrastructure, auto-scaling, and high-availability setups.', grad: 'linear-gradient(135deg,#43E97B,#38b865)' },
  { icon: 'fas fa-cogs', title: 'DevOps & Automation', desc: 'CI/CD pipelines, Docker containerization, and GitHub Actions workflows to streamline your development process.', grad: 'linear-gradient(135deg,#F7971E,#FFD200)' },
  { icon: 'fas fa-laptop-code', title: 'Custom Software Solutions', desc: 'Tailor-made software applications built to solve your unique business challenges with clean, maintainable code.', grad: 'linear-gradient(135deg,#A18CD1,#FBC2EB)' },
];

function Services() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };
  return (
    <section className="services section" id="services">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">What We Do</span>
          <h2 className="section-title">Our Services</h2>
          <p className="section-sub">Comprehensive digital solutions tailored to your business needs</p>
        </div>
        <div className="services-grid">
          {services.map((s) => (
            <div key={s.title} className="service-card glass-card reveal">
              <div className="service-icon" style={{ background: s.grad }}><i className={s.icon} /></div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              <button className="service-link" onClick={() => scrollTo('contact')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                Learn More <i className="fas fa-arrow-right" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Portfolio ── */
const projects = [
  { icon: 'fas fa-robot', grad: 'linear-gradient(135deg,#6C63FF,#00D4FF)', tags: ['React','Node.js','Gemini AI'], title: 'AI Chatbot', desc: 'An intelligent conversational chatbot integrated with Google Gemini AI for real-time smart responses and business automation.' },
  { icon: 'fas fa-briefcase', grad: 'linear-gradient(135deg,#43E97B,#38f9d7)', tags: ['MongoDB','Express','React','Node.js'], title: 'India Job Portal', desc: 'A full-featured MERN Stack job portal connecting employers and job seekers across India with advanced filtering and search.' },
  { icon: 'fas fa-tachometer-alt', grad: 'linear-gradient(135deg,#F7971E,#FFD200)', tags: ['Docker','GitHub Actions','CI/CD'], title: 'CI/CD Status Dashboard', desc: 'A real-time dashboard to monitor CI/CD pipeline status, Docker container health, and GitHub Actions workflow runs.' },
  { icon: 'fas fa-blog', grad: 'linear-gradient(135deg,#FF6584,#A18CD1)', tags: ['JWT Auth','MongoDB','REST API'], title: 'Blog Platform', desc: 'A secure, full-featured blog platform with JWT authentication, rich text editing, and MongoDB-powered content management.' },
];

function Portfolio() {
  return (
    <section className="portfolio section" id="portfolio">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Our Work</span>
          <h2 className="section-title">Portfolio</h2>
          <p className="section-sub">A showcase of projects built with passion and precision</p>
        </div>
        <div className="portfolio-grid">
          {projects.map((p) => (
            <div key={p.title} className="portfolio-card glass-card reveal">
              <div className="portfolio-img">
                <div className="portfolio-icon-bg" style={{ background: p.grad }}><i className={p.icon} /></div>
                <div className="portfolio-overlay">
                  <a href="#contact" className="overlay-btn" onClick={(e) => { e.preventDefault(); document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); }}>
                    <i className="fas fa-eye" /> View Project
                  </a>
                </div>
              </div>
              <div className="portfolio-info">
                <div className="portfolio-tags">{p.tags.map((t) => <span key={t} className="ptag">{t}</span>)}</div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Skills ── */
const skillsLeft = [
  { icon: 'fab fa-react', name: 'React.js', pct: 92, grad: 'linear-gradient(90deg,#6C63FF,#00D4FF)' },
  { icon: 'fab fa-node-js', name: 'Node.js', pct: 88, grad: 'linear-gradient(90deg,#43E97B,#38f9d7)' },
  { icon: 'fas fa-database', name: 'MongoDB', pct: 85, grad: 'linear-gradient(90deg,#00D4FF,#6C63FF)' },
  { icon: 'fab fa-java', name: 'Java', pct: 80, grad: 'linear-gradient(90deg,#FF6584,#cc4466)' },
];
const skillsRight = [
  { icon: 'fab fa-python', name: 'Python', pct: 82, grad: 'linear-gradient(90deg,#F7971E,#FFD200)' },
  { icon: 'fab fa-docker', name: 'Docker', pct: 78, grad: 'linear-gradient(90deg,#00D4FF,#0099bb)' },
  { icon: 'fab fa-aws', name: 'AWS', pct: 75, grad: 'linear-gradient(90deg,#F7971E,#FF6584)' },
  { icon: 'fas fa-infinity', name: 'GitHub Actions', pct: 83, grad: 'linear-gradient(90deg,#A18CD1,#FBC2EB)' },
];

function SkillBar({ icon, name, pct, grad }) {
  return (
    <div className="skill-item">
      <div className="skill-header">
        <span className="skill-name"><i className={icon} /> {name}</span>
        <span className="skill-percent">{pct}%</span>
      </div>
      <div className="skill-bar">
        <div className="skill-fill" data-width={pct} style={{ background: grad }} />
      </div>
    </div>
  );
}

function Skills() {
  return (
    <section className="skills section" id="skills">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Expertise</span>
          <h2 className="section-title">Our Skills</h2>
          <p className="section-sub">Technologies we master to deliver world-class solutions</p>
        </div>
        <div className="skills-grid">
          <div className="skills-bars reveal">{skillsLeft.map((s) => <SkillBar key={s.name} {...s} />)}</div>
          <div className="skills-bars reveal">{skillsRight.map((s) => <SkillBar key={s.name} {...s} />)}</div>
        </div>
      </div>
    </section>
  );
}

/* ── Why ── */
const whys = [
  { icon: 'fas fa-layer-group', title: 'Modern Tech Stack', desc: 'We use the latest and most reliable technologies to ensure your product is future-proof and maintainable.' },
  { icon: 'fas fa-shipping-fast', title: 'Fast Delivery', desc: 'Agile development methodology ensures rapid delivery without compromising on quality or functionality.' },
  { icon: 'fas fa-expand-arrows-alt', title: 'Scalable Solutions', desc: 'Architecture designed to grow with your business — from startup to enterprise scale effortlessly.' },
  { icon: 'fas fa-mobile-alt', title: 'Responsive Design', desc: 'Every product we build looks and works perfectly across all devices, screen sizes, and browsers.' },
  { icon: 'fas fa-brain', title: 'AI-Powered Features', desc: 'We integrate cutting-edge AI capabilities to give your product a competitive edge in the market.' },
  { icon: 'fas fa-tags', title: 'Affordable Pricing', desc: 'Premium quality solutions at prices that work for startups, SMEs, and enterprise businesses alike.' },
];

function Why() {
  return (
    <section className="why section" id="why">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Why Spider</span>
          <h2 className="section-title">Why Choose Us?</h2>
          <p className="section-sub">{"We don't just build products — we build partnerships"}</p>
        </div>
        <div className="why-grid">
          {whys.map((w) => (
            <div key={w.title} className="why-card glass-card reveal">
              <div className="why-icon"><i className={w.icon} /></div>
              <h3>{w.title}</h3>
              <p>{w.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Contact ── */
function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setForm({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSuccess(false), 4000);
    }, 1500);
  };

  return (
    <section className="contact section" id="contact">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Get In Touch</span>
          <h2 className="section-title">Contact Us</h2>
          <p className="section-sub">{"Ready to start your project? Let's talk!"}</p>
        </div>
        <div className="contact-grid">
          <div className="contact-info reveal">
            <h3>{"Let's Build Something Amazing"}</h3>
            <p>{"Have a project in mind? We'd love to hear about it. Send us a message and we'll get back to you as soon as possible."}</p>
            <div className="contact-items">
              <div className="contact-item glass-card">
                <div className="contact-icon"><i className="fas fa-phone" /></div>
                <div>
                  <span className="contact-label">Phone</span>
                  <a href="tel:+918438272049" className="contact-value">+91 8438272049</a>
                </div>
              </div>
              <div className="contact-item glass-card">
                <div className="contact-icon"><i className="fas fa-envelope" /></div>
                <div>
                  <span className="contact-label">Email</span>
                  <a href="mailto:yasvanth172005@gmail.com" className="contact-value">yasvanth172005@gmail.com</a>
                </div>
              </div>
              <div className="contact-item glass-card">
                <div className="contact-icon"><i className="fas fa-map-marker-alt" /></div>
                <div>
                  <span className="contact-label">Location</span>
                  <span className="contact-value">Avinashi, Tamil Nadu, India</span>
                </div>
              </div>
            </div>
            <div className="contact-socials">
              <a href="https://linkedin.com/in/harishyasvanth" target="_blank" rel="noreferrer" className="social-btn linkedin"><i className="fab fa-linkedin-in" /></a>
              <a href="https://github.com/Harish171262" target="_blank" rel="noreferrer" className="social-btn github"><i className="fab fa-github" /></a>
              <a href="mailto:yasvanth172005@gmail.com" className="social-btn email"><i className="fas fa-envelope" /></a>
              <a href="tel:+918438272049" className="social-btn phone"><i className="fas fa-phone" /></a>
            </div>
          </div>
          <div className="reveal">
            <form className="contact-form glass-card" onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label><i className="fas fa-user" /> Name</label>
                  <input type="text" name="name" value={form.name} onChange={handle} placeholder="Your Name" required />
                </div>
                <div className="form-group">
                  <label><i className="fas fa-envelope" /> Email</label>
                  <input type="email" name="email" value={form.email} onChange={handle} placeholder="your@email.com" required />
                </div>
              </div>
              <div className="form-group">
                <label><i className="fas fa-phone" /> Phone</label>
                <input type="tel" name="phone" value={form.phone} onChange={handle} placeholder="+91 XXXXXXXXXX" />
              </div>
              <div className="form-group">
                <label><i className="fas fa-comment" /> Message</label>
                <textarea name="message" value={form.message} onChange={handle} rows={5} placeholder="Tell us about your project..." required />
              </div>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <><i className="fas fa-spinner fa-spin" /> Sending...</> : <><i className="fas fa-paper-plane" /> Send Message</>}
              </button>
              {success && (
                <div className="form-success show">
                  <i className="fas fa-check-circle" /> Message sent! {"We'll"} get back to you soon.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ── */
function Footer() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo-wrap">
              <span className="logo-icon"><i className="fas fa-spider" /></span>
              <span className="logo-text">Spider</span>
            </div>
            <p>Building smart digital solutions for modern businesses. From web apps to AI integrations — we deliver excellence.</p>
            <div className="footer-socials">
              <a href="https://linkedin.com/in/harishyasvanth" target="_blank" rel="noreferrer" className="footer-social"><i className="fab fa-linkedin-in" /></a>
              <a href="https://github.com/Harish171262" target="_blank" rel="noreferrer" className="footer-social"><i className="fab fa-github" /></a>
              <a href="mailto:yasvanth172005@gmail.com" className="footer-social"><i className="fas fa-envelope" /></a>
              <a href="tel:+918438272049" className="footer-social"><i className="fas fa-phone" /></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              {['home','about','services','portfolio','skills','contact'].map((l) => (
                <li key={l}><a href={`#${l}`} onClick={(e) => { e.preventDefault(); scrollTo(l); }}><i className="fas fa-chevron-right" />{l.charAt(0).toUpperCase() + l.slice(1)}</a></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Services</h4>
            <ul className="footer-links">
              {['Web Development','AI Chatbots','UI/UX Design','Cloud Deployment','DevOps','Custom Software'].map((s) => (
                <li key={s}><a href="#services" onClick={(e) => { e.preventDefault(); scrollTo('services'); }}><i className="fas fa-chevron-right" />{s}</a></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Contact</h4>
            <div className="footer-contact-item"><i className="fas fa-phone" /><a href="tel:+918438272049">+91 8438272049</a></div>
            <div className="footer-contact-item"><i className="fas fa-envelope" /><a href="mailto:yasvanth172005@gmail.com">yasvanth172005@gmail.com</a></div>
            <div className="footer-contact-item"><i className="fas fa-map-marker-alt" /><span>Avinashi, Tamil Nadu</span></div>
            <div className="footer-contact-item"><i className="fab fa-linkedin" /><a href="https://linkedin.com/in/harishyasvanth" target="_blank" rel="noreferrer">linkedin.com/in/harishyasvanth</a></div>
            <div className="footer-contact-item"><i className="fab fa-github" /><a href="https://github.com/Harish171262" target="_blank" rel="noreferrer">github.com/Harish171262</a></div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 <span>Spider</span>. All Rights Reserved. Built by <span>Harish Yasvanth AV</span></p>
          <div className="footer-bottom-links">
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>Privacy Policy</a>
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ── Back To Top ── */
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button className={`back-to-top${show ? ' show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
      <i className="fas fa-chevron-up" />
    </button>
  );
}

/* ── App ── */
export default function App() {
  useReveal();
  useSkillBars();
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Services />
      <Portfolio />
      <Skills />
      <Why />
      <Contact />
      <Footer />
      <BackToTop />
    </>
  );
}
