/**
 * Lógica principal - Portafolio, Efectos y Asistente Widget de Mike López
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Año automático en el footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Barra superior de progreso de scroll
    const scrollProgress = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        if (!scrollProgress) return;
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgress.style.width = `${percent}%`;
    });

    // 3. Animaciones Reveal al hacer scroll
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));

    // 4. Generar Código QR dinámico hacia WhatsApp
    const qrContainer = document.getElementById('qrcode');
    if (qrContainer && typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
            text: 'https://wa.me/50584584858',
            width: 175,
            height: 175,
            colorDark: '#0a0a0a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    // 5. Descarga de contacto en formato vCard (.vcf)
    const vcardBtn = document.getElementById('downloadVcard');
    if (vcardBtn) {
        vcardBtn.addEventListener('click', () => {
            const vcard = [
                'BEGIN:VCARD',
                'VERSION:3.0',
                'N:López;Mike;;;',
                'FN:Mike López - Head Coach',
                'ORG:Zona Fitness Nicaragua',
                'TITLE:Entrenador Principal (Head Coach)',
                'TEL;TYPE=CELL,VOICE,WHATSAPP:+50584584858',
                'URL:https://wa.me/50584584858',
                'NOTE:Instagram: https://www.instagram.com/mike_lopez_r/ | TikTok: https://www.tiktok.com/@spideymike17 | Gimnasio: https://www.instagram.com/zonafitnic/',
                'END:VCARD'
            ].join('\n');

            const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'Mike_Lopez_Coach.vcf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        });
    }

    // 6. Asistente Widget Flotante (Coach Mike Bot)
    const chatToggle = document.getElementById('chatToggle');
    const chatClose = document.getElementById('chatClose');
    const chatPanel = document.getElementById('chatPanel');
    const chatMessages = document.getElementById('chatMessages');
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const quickButtons = document.querySelectorAll('.quick-reply');

    const waBase = 'https://wa.me/50584584858?text=';

    const botKnowledge = {
        presencial: `🏋️ <strong>Entrenamiento Presencial (Zona Fitness Nicaragua)</strong><br>
            Incluye corrección técnica en tiempo real, planificación mensual de rutinas, control de cargas y motivación directa en cada sesión.<br>
            <a href="${waBase}${encodeURIComponent('Hola Coach Mike, quiero info del Entrenamiento Presencial en Zona Fitness.')}" target="_blank" class="inline-block mt-2 text-neon-400 underline font-semibold">Consultar cupos por WhatsApp →</a>`,

        online: `💻 <strong>Asesoría Online Personalizada</strong><br>
            Entrena desde cualquier lugar con una rutina adaptada a tu equipo, revisión de técnica por video, guía de hábitos y soporte continuo.<br>
            <a href="${waBase}${encodeURIComponent('Hola Coach Mike, me interesa la Asesoría Online personalizada.')}" target="_blank" class="inline-block mt-2 text-neon-400 underline font-semibold">Empezar Online por WhatsApp →</a>`,

        evaluacion: `📋 <strong>Evaluación Física Inicial</strong><br>
            Diagnóstico completo: medición de composición corporal, postura, movilidad y hoja de ruta realista para tus metas.<br>
            <a href="${waBase}${encodeURIComponent('Hola Coach Mike, quiero agendar una Evaluación Física inicial.')}" target="_blank" class="inline-block mt-2 text-neon-400 underline font-semibold">Agendar Evaluación →</a>`,

        especialidades: `🔥 <strong>Especialidades del Coach Mike:</strong><br>
            • Hipertrofia (ganancia muscular)<br>
            • Pérdida de grasa y recomposición<br>
            • Entrenamiento funcional<br>
            • Asesoría 1 a 1 adaptada a tu nivel`,

        redes: `📲 <strong>Redes y Contacto Oficial:</strong><br>
            • WhatsApp: <a href="https://wa.me/50584584858" target="_blank" class="text-neon-400 underline">+505 8458 4858</a><br>
            • Instagram: <a href="https://www.instagram.com/mike_lopez_r/" target="_blank" class="text-neon-400 underline">@mike_lopez_r</a><br>
            • TikTok: <a href="https://www.tiktok.com/@spideymike17" target="_blank" class="text-neon-400 underline">@spideymike17</a><br>
            • Gimnasio: <a href="https://www.instagram.com/zonafitnic/" target="_blank" class="text-neon-400 underline">@zonafitnic</a>`,

        ubicacion: `📍 <strong>Sede:</strong> Zona Fitness Nicaragua.<br>
            Para horarios exactos de sesiones disponibles y precios actualizados, escríbele directo al Coach:<br>
            <a href="${waBase}${encodeURIComponent('Hola Coach Mike, ¿me compartes los horarios disponibles y precios?')}" target="_blank" class="inline-block mt-2 text-neon-400 underline font-semibold">Ver horarios en WhatsApp →</a>`
    };

    const addMessage = (html, sender = 'bot') => {
        if (!chatMessages) return;
        const wrapper = document.createElement('div');
        wrapper.className = sender === 'user' ? 'flex justify-end' : 'flex justify-start';

        const bubble = document.createElement('div');
        bubble.className =
            sender === 'user'
                ? 'bg-neon-400 text-black text-xs sm:text-sm font-medium px-3.5 py-2.5 rounded-2xl rounded-br-sm max-w-[85%]'
                : 'bg-dark-800 border border-white/10 text-gray-200 text-xs sm:text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-bl-sm max-w-[90%]';

        bubble.innerHTML = html;
        wrapper.appendChild(bubble);
        chatMessages.appendChild(wrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const getBotReply = (text) => {
        const q = text.toLowerCase();
        if (q.includes('presencial') || q.includes('gym') || q.includes('gimnasio')) return botKnowledge.presencial;
        if (q.includes('online') || q.includes('distancia') || q.includes('casa')) return botKnowledge.online;
        if (q.includes('evaluaci') || q.includes('valoraci') || q.includes('diagn')) return botKnowledge.evaluacion;
        if (q.includes('precio') || q.includes('costo') || q.includes('horario') || q.includes('donde') || q.includes('dónde') || q.includes('ubicaci')) return botKnowledge.ubicacion;
        if (q.includes('especialidad') || q.includes('hipertrofia') || q.includes('grasa') || q.includes('funcional')) return botKnowledge.especialidades;
        if (q.includes('rede') || q.includes('insta') || q.includes('tiktok') || q.includes('contacto') || q.includes('numero') || q.includes('número') || q.includes('whatsapp')) return botKnowledge.redes;

        return `¡Excelente pregunta! Para darte una respuesta exacta según tu objetivo, puedes escribirle directamente al Coach Mike:<br>
            <a href="${waBase}${encodeURIComponent(`Hola Coach Mike, tengo una consulta: ${text}`)}" target="_blank" class="inline-block mt-2 bg-neon-400 text-black font-bold px-3 py-1.5 rounded-lg text-xs">Enviar por WhatsApp →</a>`;
    };

    const toggleChat = (forceState) => {
        if (!chatPanel) return;
        const isOpen = typeof forceState === 'boolean' ? forceState : !chatPanel.classList.contains('is-open');
        chatPanel.classList.toggle('is-open', isOpen);
    };

    if (chatToggle) chatToggle.addEventListener('click', () => toggleChat());
    if (chatClose) chatClose.addEventListener('click', () => toggleChat(false));

    quickButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const topic = btn.getAttribute('data-topic');
            addMessage(btn.textContent.trim(), 'user');
            setTimeout(() => {
                addMessage(botKnowledge[topic] || botKnowledge.ubicacion, 'bot');
            }, 300);
        });
    });

    if (chatForm && chatInput) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;
            addMessage(text.replace(/</g, '&lt;').replace(/>/g, '&gt;'), 'user');
            chatInput.value = '';
            setTimeout(() => {
                addMessage(getBotReply(text), 'bot');
            }, 350);
        });
    }
});