(() => {
    // 1. Configuración única para producción (edita solo estos 3 valores)
    const CONFIG_RMRZ = {
        whatsappNumero: '51912767005', // Reemplaza por tu WhatsApp real con código 51
        correoContacto: 'help@rmrzlabs.com',
        urlDemoRestaurante: 'https://rmrzlabs.com/#contacto' // Pon aquí el subdominio de tu demo pública
    };

    // Inyectar enlaces centralizados
    document.querySelectorAll('[data-wsp-link]').forEach(el => {
        const msg = el.getAttribute('data-wsp-msg') || 'Hola RMRZ Labs, quiero más información.';
        el.href = `https://wa.me/${CONFIG_RMRZ.whatsappNumero}?text=${encodeURIComponent(msg)}`;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
    });

    document.querySelectorAll('[data-demo-link]').forEach(el => {
        el.href = CONFIG_RMRZ.urlDemoRestaurante;
    });

    document.querySelectorAll('[data-email-link]').forEach(el => {
        el.href = `mailto:${CONFIG_RMRZ.correoContacto}`;
        el.textContent = CONFIG_RMRZ.correoContacto;
    });

    const anio = document.getElementById('anioActual');
    if (anio) anio.textContent = new Date().getFullYear();

    // Menú móvil
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    navToggle?.addEventListener('click', () => navLinks?.classList.toggle('open'));
    navLinks?.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => navLinks.classList.remove('open'));
    });

    // 2. Motor Parallax (Scroll + Mouse en escritorio, limitado en móvil para evitar superposiciones)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const parallaxLayers = Array.from(document.querySelectorAll('.parallax-layer'));
    const scrollProgress = document.getElementById('scrollProgress');

    let mouseX = 0;
    let mouseY = 0;
    let ticking = false;

    function actualizarParallax() {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

        if (scrollProgress) {
            scrollProgress.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
        }

        if (!reduceMotion) {
            const factorMovil = window.innerWidth < 768 ? 0.35 : 1;
            const viewportH = window.innerHeight;

            parallaxLayers.forEach(layer => {
                const speed = parseFloat(layer.dataset.speed || '0');
                const mouseFactor = parseFloat(layer.dataset.mouse || '0');

                let offsetY = 0;
                if (layer.closest('.bg-scene')) {
                    offsetY = Math.max(-140, Math.min(140, scrollY * speed * 0.45));
                } else {
                    const rect = layer.getBoundingClientRect();
                    const centroRelativo = (rect.top + rect.height / 2) - (viewportH / 2);
                    offsetY = Math.max(-75, Math.min(75, centroRelativo * speed * factorMovil));
                }

                const offsetMouseX = window.innerWidth >= 960 ? mouseX * mouseFactor : 0;
                const offsetMouseY = window.innerWidth >= 960 ? mouseY * mouseFactor : 0;

                layer.style.transform = `translate3d(${offsetMouseX.toFixed(1)}px, ${(offsetY + offsetMouseY).toFixed(1)}px, 0)`;
            });
        }

        ticking = false;
    }

    function solicitarFrame() {
        if (!ticking) {
            requestAnimationFrame(actualizarParallax);
            ticking = true;
        }
    }

    window.addEventListener('scroll', solicitarFrame, { passive: true });
    window.addEventListener('resize', solicitarFrame, { passive: true });

    if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
        window.addEventListener('pointermove', (e) => {
            mouseX = (e.clientX / window.innerWidth) - 0.5;
            mouseY = (e.clientY / window.innerHeight) - 0.5;
            solicitarFrame();
        }, { passive: true });
    }

    actualizarParallax();

    // 3. Efecto Spotlight en las tarjetas Bento
    document.querySelectorAll('.bento-card').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });

    // 4. Revelado progresivo + contadores animados
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');

            entry.target.querySelectorAll('[data-counter]').forEach(el => {
                if (el.dataset.animado) return;
                el.dataset.animado = '1';
                const destino = parseFloat(el.dataset.counter);
                const sufijo = el.dataset.suffix || '';
                const decimales = String(destino).includes('.') ? 1 : 0;
                const inicio = performance.now();
                const duracion = 900;

                function paso(ahora) {
                    const progreso = Math.min(1, (ahora - inicio) / duracion);
                    const valor = destino * (1 - Math.pow(1 - progreso, 3));
                    el.textContent = `${valor.toFixed(decimales)}${sufijo}`;
                    if (progreso < 1) requestAnimationFrame(paso);
                }
                requestAnimationFrame(paso);
            });

            observer.unobserve(entry.target);
        });
    }, { threshold: 0.14 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();