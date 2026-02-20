document.addEventListener('DOMContentLoaded', () => {
    // Advanced Intersection Observer for Staggered Reveals
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay based on element index or data attribute
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('appear');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach((el, i) => {
        // Automatically stagger siblings if they don't have explicit delays
        if (el.parentElement.classList.contains('services-grid') ||
            el.parentElement.classList.contains('stack-grid') ||
            el.parentElement.classList.contains('reasons-grid')) {
            el.dataset.delay = (i % 4) * 150;
        }
        observer.observe(el);
    });

    // Dynamic Background Particles
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-2';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);

    let particles = [];
    let resizeTimeout;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(resizeCanvas, 100);
    });
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        draw() {
            ctx.fillStyle = `rgba(59, 130, 246, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < 50; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // Hero Parallax & Tilt Effect
    const hero = document.querySelector('.hero-section');
    if (hero) {
        document.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const xPos = (clientX / window.innerWidth - 0.5) * 20;
            const yPos = (clientY / window.innerHeight - 0.5) * 20;

            hero.style.transform = `perspective(1000px) rotateY(${xPos * 0.05}deg) rotateX(${-yPos * 0.05}deg)`;

            const content = hero.querySelector('.hero-content');
            if (content) {
                content.style.transform = `translate(${xPos}px, ${yPos}px)`;
            }
        });
    }

    // Scroll Progress Indicator or Navbar Blur consistency
    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        if (window.scrollY > 50) {
            header.style.background = 'rgba(15, 23, 42, 0.8)';
            header.style.boxShadow = '0 10px 30px -10px rgba(0, 0, 0, 0.5)';
        } else {
            header.style.background = 'var(--glass-bg)';
            header.style.boxShadow = 'var(--shadow-soft)';
        }
    });

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Mobile Menu Toggle
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenu.classList.toggle('is-active');
        });
    }

    // Form Interactions with Formspree
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            const status = document.createElement('p');
            status.style.marginTop = '10px';
            status.style.fontSize = '0.9rem';

            // Clear previous status
            const existingStatus = contactForm.querySelector('.form-status');
            if (existingStatus) existingStatus.remove();

            btn.innerText = 'Sending...';
            btn.disabled = true;

            const data = new FormData(contactForm);

            try {
                const response = await fetch(contactForm.action, {
                    method: contactForm.method,
                    body: data,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    status.classList.add('form-status', 'success');
                    status.style.color = 'var(--secondary-color)';
                    status.innerHTML = '<i class="fas fa-check-circle"></i> Thanks! Message sent successfully.';
                    contactForm.reset();
                } else {
                    const errorData = await response.json();
                    status.classList.add('form-status', 'error');
                    status.style.color = '#ef4444';
                    if (Object.hasOwn(errorData, 'errors')) {
                        status.innerText = errorData["errors"].map(error => error["message"]).join(", ");
                    } else {
                        status.innerText = "Oops! There was a problem sending your form.";
                    }
                }
            } catch (error) {
                status.classList.add('form-status', 'error');
                status.style.color = '#ef4444';
                status.innerText = "Oops! There was a problem sending your form.";
            }

            contactForm.appendChild(status);
            btn.innerText = originalText;
            btn.disabled = false;
        });
    }
});
