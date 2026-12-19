/* ==========================================================================
   CENTRO LUCI NAIL — CAROLINA LÓPEZ
   Conectado en tiempo real a Supabase (Postgres + Realtime)
   Vista Pública (Clientas) + Panel Privado por Enlace (#carolina) con PIN
   ========================================================================== */

(() => {
  'use strict';

  const SALON = {
    name: 'Centro Luci Nail',
    owner: 'Carolina López',
    phoneRaw: '613369630',
    phoneIntl: '34613369630',
    email: 'cl1820508@gmail.com',
  };

  const SUPABASE_URL = 'https://rokingxcodojknynbcnm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_L-m3KgtMrOj-quS-BizIWQ_8dtGD_Bn';

  const db =
    window.supabase && typeof window.supabase.createClient === 'function'
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

  const STORAGE_KEY = 'luciNailStudio_cache_v3';

  const MONTHS_ES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(isoDate, days) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + Number(days));
    return toISODate(dt);
  }

  function formatDateES(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    return `${d} ${MONTHS_ES[m - 1].slice(0, 3)} ${y}`;
  }

  function daysUntil(isoDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = isoDate.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
  }

  function normalizePhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return SALON.phoneIntl;
    if (digits.length === 9) return `34${digits}`;
    return digits;
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFallbackData() {
    return {
      ownerPin: '1234',
      scheduleText: 'Lunes a Sábado · 10:00 – 20:00 (con cita previa)',
      locationText: 'Centro Luci Nail · Solicita la ubicación exacta por WhatsApp',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Centro+Luci+Nail',
      services: [
        {
          id: 'srv-manicure',
          name: 'Manicure',
          price: '25 €',
          duration: '45 min',
          icon: '💅',
          description: 'Limpieza profunda de cutículas, limado perfecto, hidratación y esmaltado profesional de larga duración.',
        },
        {
          id: 'srv-pedicure',
          name: 'Pedicure',
          price: '20 €',
          duration: '50 min',
          icon: '🌸',
          description: 'Cuidado estético completo para tus pies, suavizado, cutículas impecables y esmaltado brillante.',
        },
        {
          id: 'srv-rubber',
          name: 'Nivelación Base Rubber',
          price: 'Desde 25 €',
          duration: '60 min',
          icon: '✨',
          description: 'Refuerzo estructural flexible que corrige imperfecciones, aporta brillo espejo y fortalece la uña natural.',
        },
        {
          id: 'srv-acrigel',
          name: 'Acrigel',
          price: 'Consultar',
          duration: '75 min',
          icon: '👑',
          description: 'Extensión y escultura ultra resistente y ligera con acabado elegante personalizado a tu gusto.',
        },
        {
          id: 'srv-retoque',
          name: 'Retoque',
          price: '10 €',
          duration: '30 min',
          icon: '💎',
          description: 'Mantenimiento periódico, recorte y renovación del diseño para mantener tus uñas siempre impecables.',
        },
      ],
      gallery: [
        {
          id: 'gal-1',
          clientName: 'Sofía R.',
          service: 'Manicure',
          caption: 'Rosa palo y lavanda con micro-francés dorado de acabado espejo.',
          image: 'public/images/gallery-manicure.jpg',
        },
        {
          id: 'gal-2',
          clientName: 'Valeria M.',
          service: 'Nivelación Base Rubber',
          caption: 'Nivelación Base Rubber en rosa milky y lila suave, brillo natural.',
          image: 'public/images/gallery-rubber.jpg',
        },
        {
          id: 'gal-3',
          clientName: 'Camila G.',
          service: 'Acrigel',
          caption: 'Acrigel degradado ciruela a rosa palo con micro-perlas 3D y pan de oro.',
          image: 'public/images/gallery-acrigel.jpg',
        },
        {
          id: 'gal-4',
          clientName: 'Elena P.',
          service: 'Retoque',
          caption: 'Retoque y renovación con tonos perlados en lavanda y rosa suave.',
          image: 'public/images/hero-nails.jpg',
        },
      ],
      appointments: [],
      reminders: [],
      faqs: [
        {
          id: 'faq-1',
          keywords: 'precio, precios, cuesta, tarifa, valor, cuanto',
          question: '¿Cuáles son los precios?',
          answer: 'DYNAMIC_PRICES',
        },
        {
          id: 'faq-2',
          keywords: 'cita, reservar, agenda, turno, hora, calendario',
          question: '¿Cómo pido una cita?',
          answer: 'Ve a la sección "Pide tu Cita", elige tu servicio, fecha y hora, y pulsa en "Confirmar y Guardar mi Cita". Quedará registrada automáticamente en el calendario de Carolina.',
        },
        {
          id: 'faq-3',
          keywords: 'retoque, recorte, recordatorio, dias, mantenimiento',
          question: '¿Cada cuánto es el retoque?',
          answer: 'Recomendamos realizar tu retoque o recorte cada 15 a 21 días (el retoque cuesta 10 €). Al pedir cita puedes activar tu recordatorio automático.',
        },
        {
          id: 'faq-4',
          keywords: 'rubber, acrigel, diferencia, debil, larga',
          question: '¿Base Rubber o Acrigel?',
          answer: 'La Nivelación Base Rubber refuerza y protege tu uña natural con acabado espejo. El Acrigel es ideal si deseas alargar y esculpir uñas más resistentes.',
        },
        {
          id: 'faq-5',
          keywords: 'contacto, telefono, whatsapp, correo, gmail, carolina',
          question: 'Contacto de Carolina',
          answer: 'Puedes contactar directamente con Carolina López en Centro Luci Nail al WhatsApp/Teléfono 613 369 630 o al correo cl1820508@gmail.com.',
        },
      ],
    };
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getFallbackData();
      return { ...getFallbackData(), ...JSON.parse(raw) };
    } catch {
      return getFallbackData();
    }
  }

  let state = loadCache();
  let isCloudConnected = false;
  let isOwnerAuthenticated = false;
  let clientCalDate = new Date();
  let clientSelectedISO = toISODate(new Date());
  let ownerCalDate = new Date();
  let ownerSelectedISO = toISODate(new Date());
  let activeGalleryFilter = 'Todos';

  function saveCache() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si excede cuota local
    }
  }

  function setCloudBadge(text) {
    const el = document.getElementById('cloudStatusBadge');
    if (el) el.textContent = text;
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  // =========================================================================
  // SINCRONIZACIÓN CON SUPABASE (LECTURA + REALTIME)
  // =========================================================================
  async function syncFromSupabase(silent = true) {
    if (!db) {
      setCloudBadge('⚠️ Modo local (sin conexión a Supabase)');
      return false;
    }

    try {
      const [srvRes, appRes, remRes, galRes, faqRes, setRes] = await Promise.all([
        db.from('luci_services').select('*').order('sort_order', { ascending: true }),
        db.from('luci_appointments').select('*').order('appointment_date', { ascending: true }),
        db.from('luci_reminders').select('*').order('next_date', { ascending: true }),
        db.from('luci_gallery').select('*').order('created_at', { ascending: false }),
        db.from('luci_faqs').select('*').order('created_at', { ascending: true }),
        db.from('luci_settings').select('*').eq('id', 'main').maybeSingle(),
      ]);

      if (srvRes.error) throw srvRes.error;
      if (appRes.error) throw appRes.error;
      if (remRes.error) throw remRes.error;
      if (galRes.error) throw galRes.error;
      if (faqRes.error) throw faqRes.error;

      if (srvRes.data && srvRes.data.length) {
        state.services = srvRes.data.map((s) => ({
          id: s.id,
          name: s.name,
          price: s.price,
          duration: s.duration,
          icon: s.icon || '💅',
          description: s.description || '',
        }));
      }

      state.appointments = (appRes.data || []).map((a) => ({
        id: a.id,
        clientName: a.client_name,
        clientPhone: a.client_phone,
        clientEmail: a.client_email || '',
        service: a.service,
        price: a.price || '',
        date: a.appointment_date,
        time: a.appointment_time,
        status: a.status || 'Pendiente',
        reminderDays: a.reminder_days ?? 21,
        notes: a.notes || '',
      }));

      state.reminders = (remRes.data || []).map((r) => ({
        id: r.id,
        appointmentId: r.appointment_id,
        clientName: r.client_name,
        clientPhone: r.client_phone,
        clientEmail: r.client_email || '',
        service: r.service,
        intervalDays: r.interval_days ?? 21,
        nextDate: r.next_date,
        sent: Boolean(r.sent),
        message: r.message,
      }));

      if (galRes.data) {
        state.gallery = galRes.data.map((g) => ({
          id: g.id,
          clientName: g.client_name,
          service: g.service,
          caption: g.caption || '',
          image: g.image_url,
        }));
      }

      if (faqRes.data && faqRes.data.length) {
        state.faqs = faqRes.data.map((f) => ({
          id: f.id,
          keywords: f.keywords,
          question: f.question,
          answer: f.answer,
        }));
      }

      if (setRes.data) {
        state.ownerPin = setRes.data.owner_pin || '1234';
        state.scheduleText = setRes.data.schedule_text || state.scheduleText;
        state.locationText = setRes.data.location_text || state.locationText;
        state.mapsUrl = setRes.data.maps_url || state.mapsUrl;
      }

      isCloudConnected = true;
      setCloudBadge('☁️ Conectado en tiempo real (Supabase)');
      saveCache();
      refreshClientView();
      renderChatChips();
      if (isOwnerAuthenticated) refreshOwnerDashboard();
      if (!silent) showToast('Datos sincronizados con Supabase ☁️');
      return true;
    } catch (err) {
      console.error('Error sincronizando con Supabase:', err);
      isCloudConnected = false;
      setCloudBadge('⚠️ Sin conexión (usando caché local)');
      if (!silent) showToast('No se pudo sincronizar con Supabase');
      return false;
    }
  }

  function subscribeRealtime() {
    if (!db) return;
    db.channel('luci-nail-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'luci_appointments' }, (payload) => {
        syncFromSupabase(true).then(() => {
          if (isOwnerAuthenticated && payload.eventType === 'INSERT') {
            showToast('🔔 ¡Nueva reserva recibida en tu calendario!');
          }
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'luci_reminders' }, () => {
        syncFromSupabase(true);
      })
      .subscribe();
  }

  // =========================================================================
  // MOTOR 3D INTERACTIVO (RATÓN + TÁCTIL MÓVIL + GIROSCOPIO)
  // =========================================================================
  let gyroInitialized = false;

  function applyTiltAtPoint(card, clientX, clientY, maxTilt) {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    card.classList.add('is-interacting');
    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  }

  function resetTilt(card) {
    card.classList.remove('is-interacting');
    card.style.transform = '';
  }

  function initMobileGyroscope() {
    if (gyroInitialized || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const heroStage = document.querySelector('.hero-3d-stage');
    if (!heroStage) return;

    const startListening = () => {
      if (gyroInitialized) return;
      gyroInitialized = true;
      window.addEventListener(
        'deviceorientation',
        (ev) => {
          if (ev.gamma === null || ev.beta === null) return;
          if (heroStage.classList.contains('is-interacting')) return;
          const clampedGamma = Math.max(-28, Math.min(28, ev.gamma));
          const clampedBeta = Math.max(-24, Math.min(24, ev.beta - 42));
          const rotateY = (clampedGamma / 28) * 12;
          const rotateX = (-clampedBeta / 24) * 10;
          const mx = 50 + (clampedGamma / 28) * 35;
          const my = 50 + (clampedBeta / 24) * 35;

          heroStage.style.animation = 'none';
          heroStage.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
          heroStage.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          heroStage.style.setProperty('--my', `${my.toFixed(1)}%`);
        },
        { passive: true }
      );
    };

    // En iOS 13+ se requiere un toque del usuario para activar el giroscopio
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      heroStage.addEventListener(
        'click',
        () => {
          DeviceOrientationEvent.requestPermission()
            .then((res) => {
              if (res === 'granted') startListening();
            })
            .catch(() => {});
        },
        { once: true }
      );
    } else {
      startListening();
    }
  }

  function bind3DTilt(root = document) {
    const cards = root.querySelectorAll('[data-tilt]');
    cards.forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      const maxTilt = Number(card.dataset.tiltMax || 9);

      // Escritorio (ratón)
      card.addEventListener('mousemove', (e) => {
        applyTiltAtPoint(card, e.clientX, e.clientY, maxTilt);
      });
      card.addEventListener('mouseleave', () => resetTilt(card));

      // Móvil y tablet (pantalla táctil)
      card.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches && e.touches[0]) {
            applyTiltAtPoint(card, e.touches[0].clientX, e.touches[0].clientY, maxTilt);
          }
        },
        { passive: true }
      );
      card.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches && e.touches[0]) {
            applyTiltAtPoint(card, e.touches[0].clientX, e.touches[0].clientY, maxTilt);
          }
        },
        { passive: true }
      );
      card.addEventListener('touchend', () => resetTilt(card), { passive: true });
      card.addEventListener('touchcancel', () => resetTilt(card), { passive: true });
    });

    initMobileGyroscope();
  }

  // =========================================================================
  // ENLACES WHATSAPP, GMAIL, GOOGLE CALENDAR Y .ICS
  // =========================================================================
  function buildWhatsAppURL(phone, message) {
    return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
  }

  function buildGmailURL(to, subject, body, cc = '') {
    const ccParam = cc ? `&cc=${encodeURIComponent(cc)}` : '';
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to || SALON.email)}${ccParam}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function buildGoogleCalendarURL(app) {
    const startCompact = `${app.date.replace(/-/g, '')}T${app.time.replace(':', '')}00`;
    const [hh, mm] = app.time.split(':').map(Number);
    const endHour = String((hh + 1) % 24).padStart(2, '0');
    const endCompact = `${app.date.replace(/-/g, '')}T${endHour}${String(mm).padStart(2, '0')}00`;
    const title = `Cita ${SALON.name} - ${app.service} (${app.clientName})`;
    const details = `Clienta: ${app.clientName}\nTeléfono: ${app.clientPhone}\nServicio: ${app.service} (${app.price || ''})\nNotas: ${app.notes || 'Sin notas'}\nAtiende: ${SALON.owner} (${SALON.phoneRaw})`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startCompact}/${endCompact}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(SALON.name)}`;
  }

  function makeVEvent(app) {
    const startCompact = `${app.date.replace(/-/g, '')}T${app.time.replace(':', '')}00`;
    const [hh, mm] = app.time.split(':').map(Number);
    const endHour = String((hh + 1) % 24).padStart(2, '0');
    const endCompact = `${app.date.replace(/-/g, '')}T${endHour}${String(mm).padStart(2, '0')}00`;
    return [
      'BEGIN:VEVENT',
      `UID:${app.id}@lucinail`,
      `DTSTART:${startCompact}`,
      `DTEND:${endCompact}`,
      `SUMMARY:Cita Centro Luci Nail - ${app.service} (${app.clientName})`,
      `DESCRIPTION:Clienta: ${app.clientName} | Tel: ${app.clientPhone} | Servicio: ${app.service} | Estado: ${app.status} | Notas: ${app.notes || '-'}`,
      `LOCATION:Centro Luci Nail - Carolina López`,
      'END:VEVENT',
    ].join('\r\n');
  }

  function downloadICS(apps, filename) {
    const list = Array.isArray(apps) ? apps : [apps];
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Centro Luci Nail//Agenda Carolina//ES',
      ...list.map(makeVEvent),
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'calendario-luci-nail.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Archivo de calendario (.ICS) descargado');
  }

  function appointmentMessage(app) {
    const code = app.id.slice(-6).toUpperCase();
    return `¡Hola ${SALON.owner}! 💅✨💖\nAcabo de reservar mi cita en *${SALON.name}* y me hace mucha ilusión ir a consentir mis uñas contigo 🌸\n\n📋 *Información de mi reserva* (#${code}):\n• *Clienta:* ${app.clientName}\n• *Servicio:* ${app.service} (${app.price || ''})\n• *Fecha:* ${formatDateES(app.date)}\n• *Hora:* ${app.time}\n• *Teléfono:* ${app.clientPhone}\n• *Notas:* ${app.notes || 'Ninguna'}\n\n¡Muchas gracias por tu atención! Quedo pendiente de tu confirmación 💜✨`;
  }

  function clientReceiptMessage(app) {
    const code = app.id.slice(-6).toUpperCase();
    return `💖 *¡GRACIAS POR TU RESERVA EN ${SALON.name.toUpperCase()}!* 💅✨\nCódigo de cita: #${code}\n• *Clienta:* ${app.clientName}\n• *Servicio:* ${app.service} (${app.price || ''})\n• *Fecha:* ${formatDateES(app.date)} a las ${app.time}\n• *Notas:* ${app.notes || 'Ninguna'}\n• *Atiende:* ${SALON.owner}\n• *WhatsApp:* ${SALON.phoneRaw}\n• *Correo:* ${SALON.email}\n• *Horario:* ${state.scheduleText}\n\n¡Será un placer atenderte y dejar tus uñas preciosas! 🌸💜`;
  }

  // =========================================================================
  // ENLACE PRIVADO DE CAROLINA (#carolina o ?panel=carolina)
  // =========================================================================
  function isOwnerRoute() {
    const hash = (window.location.hash || '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return (
      hash === '#carolina' ||
      hash === '#panel-carolina' ||
      params.get('panel') === 'carolina' ||
      params.get('admin') === 'carolina'
    );
  }

  function clearOwnerRouteFromURL() {
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      window.location.hash = '';
    }
  }

  function checkOwnerRoute() {
    if (!isOwnerRoute()) return;
    if (isOwnerAuthenticated) {
      showOwnerDashboard();
    } else {
      document.getElementById('ownerLoginError').classList.add('hidden');
      document.getElementById('ownerPinInput').value = '';
      openModal('ownerLoginModal');
      setTimeout(() => document.getElementById('ownerPinInput').focus(), 80);
    }
  }

  function showOwnerDashboard() {
    document.getElementById('clientView').classList.add('hidden');
    document.getElementById('ownerDashboard').classList.remove('hidden');
    document.getElementById('chatWidget').classList.add('hidden');
    refreshOwnerDashboard();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showClientView() {
    document.getElementById('ownerDashboard').classList.add('hidden');
    document.getElementById('clientView').classList.remove('hidden');
    document.getElementById('chatWidget').classList.remove('hidden');
    clearOwnerRouteFromURL();
    refreshClientView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // RENDER VISTA CLIENTA
  // =========================================================================
  function renderPublicContactInfo() {
    document.getElementById('publicScheduleText').textContent = state.scheduleText;
    const locLink = document.getElementById('publicLocationLink');
    locLink.textContent = state.locationText;
    locLink.href = state.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=Centro+Luci+Nail';
  }

  function renderServices() {
    const grid = document.getElementById('servicesGrid');
    grid.innerHTML = state.services.map((srv) => `
      <article class="service-card tilt-card" data-tilt data-tilt-max="7">
        <div>
          <div class="service-top">
            <span class="service-icon">${escapeHTML(srv.icon || '💅')}</span>
            <span class="service-price">${escapeHTML(srv.price)}</span>
          </div>
          <h3>${escapeHTML(srv.name)}</h3>
          <p>${escapeHTML(srv.description)}</p>
        </div>
        <div>
          <div class="service-meta">
            <span>⏱ ${escapeHTML(srv.duration)}</span>
            <span>Centro Luci Nail</span>
          </div>
          <button type="button" class="btn btn-secondary btn-full" style="margin-top:14px" data-pick-service="${escapeHTML(srv.name)}">
            Reservar este servicio
          </button>
        </div>
      </article>
    `).join('');

    const optionsHTML = state.services
      .map((s) => `<option value="${escapeHTML(s.name)}">${escapeHTML(s.name)} — ${escapeHTML(s.price)}</option>`)
      .join('');
    document.getElementById('serviceSelect').innerHTML = optionsHTML;
    document.getElementById('editAppService').innerHTML = optionsHTML;

    grid.querySelectorAll('[data-pick-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('serviceSelect').value = btn.dataset.pickService;
        document.getElementById('citas').scrollIntoView({ behavior: 'smooth' });
        showToast(`Servicio "${btn.dataset.pickService}" seleccionado`);
      });
    });

    bind3DTilt(grid);
  }

  function renderPublicGallery() {
    const grid = document.getElementById('galleryGrid');
    const items = activeGalleryFilter === 'Todos'
      ? state.gallery
      : state.gallery.filter((item) => item.service === activeGalleryFilter);

    if (!items.length) {
      grid.innerHTML = `<p class="muted-text">Pronto añadiremos más fotos en esta categoría.</p>`;
      return;
    }

    grid.innerHTML = items.map((item) => `
      <article class="gallery-card tilt-card" data-tilt data-tilt-max="6">
        <div class="gallery-img-wrap" data-lightbox="${item.id}">
          <img src="${item.image}" alt="${escapeHTML(item.service)} - ${escapeHTML(item.clientName)}" loading="lazy" />
          <span class="gallery-tag">${escapeHTML(item.service)}</span>
        </div>
        <div class="gallery-body">
          <div>
            <strong>${escapeHTML(item.clientName)}</strong>
            <p>${escapeHTML(item.caption || 'Trabajo realizado en Centro Luci Nail')}</p>
          </div>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.lightbox));
    });

    bind3DTilt(grid);
  }

  function openLightbox(id) {
    const item = state.gallery.find((g) => g.id === id);
    if (!item) return;
    document.getElementById('lightboxImg').src = item.image;
    document.getElementById('lightboxTitle').textContent = `${item.clientName} · ${item.service}`;
    document.getElementById('lightboxDesc').textContent = item.caption || '';
    openModal('lightboxModal');
  }

  function renderClientCalendar() {
    const year = clientCalDate.getFullYear();
    const month = clientCalDate.getMonth();
    document.getElementById('clientCalendarMonthLabel').textContent = `${MONTHS_ES[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = toISODate(new Date());

    const byDate = {};
    state.appointments.forEach((app) => {
      if (app.status !== 'Cancelada') {
        byDate[app.date] = (byDate[app.date] || 0) + 1;
      }
    });

    let html = '';
    for (let i = 0; i < startWeekday; i++) html += `<div class="cal-day empty"></div>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const count = byDate[iso] || 0;
      const classes = ['cal-day'];
      if (iso === todayISO) classes.push('today');
      if (iso === clientSelectedISO) classes.push('selected');
      const dots = count > 0
        ? `<div class="cal-dots">${'<span class="cal-dot"></span>'.repeat(Math.min(count, 3))}</div>`
        : '';
      html += `<button type="button" class="${classes.join(' ')}" data-client-cal="${iso}"><span>${day}</span>${dots}</button>`;
    }

    const grid = document.getElementById('clientCalendarGrid');
    grid.innerHTML = html;

    grid.querySelectorAll('[data-client-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clientSelectedISO = btn.dataset.clientCal;
        document.getElementById('appointmentDate').value = clientSelectedISO;
        renderClientCalendar();
      });
    });

    const occupiedTimes = state.appointments
      .filter((a) => a.date === clientSelectedISO && a.status !== 'Cancelada')
      .map((a) => a.time)
      .sort();

    document.getElementById('clientSelectedDayTitle').textContent = `Fecha: ${formatDateES(clientSelectedISO)}`;
    document.getElementById('clientSelectedDayStatus').textContent =
      occupiedTimes.length ? `${occupiedTimes.length} hora(s) ocupada(s)` : 'Día disponible';
    document.getElementById('clientSelectedDayInfo').textContent = occupiedTimes.length
      ? `Horas ya reservadas este día: ${occupiedTimes.join(', ')}. Elige otro horario libre en el formulario.`
      : 'Todos los horarios están disponibles este día. ¡Reserva tu cita y se guardará al instante en el calendario de Carolina!';
  }

  // =========================================================================
  // RENDER PANEL PRIVADO DE LA DUEÑA (CAROLINA)
  // =========================================================================
  function renderOwnerKPIs() {
    document.getElementById('kpiAppointments').textContent = state.appointments.filter((a) => a.status !== 'Cancelada').length;
    document.getElementById('kpiPending').textContent = state.appointments.filter((a) => a.status === 'Pendiente').length;
    document.getElementById('kpiReminders').textContent = state.reminders.length;
    document.getElementById('kpiGallery').textContent = state.gallery.length;
  }

  function renderOwnerCalendar() {
    const year = ownerCalDate.getFullYear();
    const month = ownerCalDate.getMonth();
    document.getElementById('ownerCalendarMonthLabel').textContent = `${MONTHS_ES[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = toISODate(new Date());

    const byDate = {};
    state.appointments.forEach((app) => {
      if (app.status !== 'Cancelada') {
        byDate[app.date] = (byDate[app.date] || 0) + 1;
      }
    });

    let html = '';
    for (let i = 0; i < startWeekday; i++) html += `<div class="cal-day empty"></div>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const count = byDate[iso] || 0;
      const classes = ['cal-day'];
      if (iso === todayISO) classes.push('today');
      if (iso === ownerSelectedISO) classes.push('selected');
      const dots = count > 0
        ? `<div class="cal-dots">${'<span class="cal-dot"></span>'.repeat(Math.min(count, 3))}</div>`
        : '';
      html += `<button type="button" class="${classes.join(' ')}" data-owner-cal="${iso}"><span>${day}</span>${dots}</button>`;
    }

    const grid = document.getElementById('ownerCalendarGrid');
    grid.innerHTML = html;

    grid.querySelectorAll('[data-owner-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ownerSelectedISO = btn.dataset.ownerCal;
        renderOwnerCalendar();
      });
    });

    const dayApps = state.appointments
      .filter((a) => a.date === ownerSelectedISO)
      .sort((a, b) => a.time.localeCompare(b.time));

    document.getElementById('ownerSelectedDayTitle').textContent = `Citas del ${formatDateES(ownerSelectedISO)}`;
    document.getElementById('ownerSelectedDayCount').textContent = `${dayApps.length} ${dayApps.length === 1 ? 'cita' : 'citas'}`;

    const listEl = document.getElementById('ownerSelectedDayList');
    if (!dayApps.length) {
      listEl.innerHTML = `<p class="muted-text" style="margin:4px 0">No tienes citas registradas este día.</p>`;
      return;
    }

    listEl.innerHTML = dayApps.map((app) => `
      <div class="mini-app-item">
        <div>
          <strong>${escapeHTML(app.time)} · ${escapeHTML(app.clientName)}</strong>
          <small>${escapeHTML(app.service)} (${escapeHTML(app.price || '')}) · 📞 ${escapeHTML(app.clientPhone)} · ${escapeHTML(app.status)}</small>
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-outline-sm" data-edit-app="${app.id}">Editar</button>
          <a href="${buildGoogleCalendarURL(app)}" target="_blank" rel="noopener noreferrer" class="btn btn-cal-sm" title="Guardar en Google Calendar">📅</a>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-edit-app]').forEach((btn) => {
      btn.addEventListener('click', () => openEditAppointment(btn.dataset.editApp));
    });
  }

  function renderOwnerAppointments() {
    const query = (document.getElementById('searchAppointments').value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('filterStatus').value;

    const filtered = state.appointments
      .filter((app) => {
        const matchesStatus = statusFilter === 'Todas' || app.status === statusFilter;
        const hay = `${app.clientName} ${app.clientPhone} ${app.service} ${app.notes || ''}`.toLowerCase();
        return matchesStatus && hay.includes(query);
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    document.getElementById('ownerTotalAppsBadge').textContent = `${filtered.length} citas`;

    const list = document.getElementById('appointmentsList');
    if (!filtered.length) {
      list.innerHTML = `<p class="muted-text">No hay citas registradas con este filtro.</p>`;
      return;
    }

    list.innerHTML = filtered.map((app) => {
      const waClient = buildWhatsAppURL(
        app.clientPhone,
        `Hola ${app.clientName} 💅✨ Soy ${SALON.owner} de *${SALON.name}*. Tu cita está *${app.status.toLowerCase()}* para el *${formatDateES(app.date)} a las ${app.time}* (${app.service}). ¡Te espero!`
      );
      const gmailLink = buildGmailURL(
        app.clientEmail || SALON.email,
        `Cita ${SALON.name} - ${formatDateES(app.date)}`,
        appointmentMessage(app)
      );
      const gcalLink = buildGoogleCalendarURL(app);

      return `
        <article class="record-card">
          <div class="record-header">
            <div>
              <strong>${escapeHTML(app.clientName)}</strong>
              <div style="font-size:0.86rem;color:var(--plum-700);font-weight:700">${escapeHTML(app.service)} · ${escapeHTML(app.price || '')}</div>
            </div>
            <span class="status-badge status-${escapeHTML(app.status)}">${escapeHTML(app.status)}</span>
          </div>
          <div class="record-meta">
            <span>📅 ${formatDateES(app.date)} a las <strong>${escapeHTML(app.time)}</strong></span>
            <span>📞 ${escapeHTML(app.clientPhone)} ${app.clientEmail ? `· ✉️ ${escapeHTML(app.clientEmail)}` : ''}</span>
          </div>
          ${app.notes ? `<div class="record-note">📝 ${escapeHTML(app.notes)}</div>` : ''}
          <div class="record-actions">
            <button type="button" class="btn btn-outline-sm" data-edit-app="${app.id}">✏️ Modificar</button>
            <a href="${waClient}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-sm">WhatsApp</a>
            <a href="${gmailLink}" target="_blank" rel="noopener noreferrer" class="btn btn-gmail-sm">Gmail</a>
            <a href="${gcalLink}" target="_blank" rel="noopener noreferrer" class="btn btn-cal-sm">+ Google Cal</a>
            <button type="button" class="btn btn-outline-sm" data-ics-app="${app.id}">.ICS</button>
            <button type="button" class="btn btn-danger-sm" data-del-app="${app.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-app]').forEach((btn) => {
      btn.addEventListener('click', () => openEditAppointment(btn.dataset.editApp));
    });
    list.querySelectorAll('[data-ics-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const app = state.appointments.find((a) => a.id === btn.dataset.icsApp);
        if (app) downloadICS(app, `cita-${app.clientName.replace(/\s+/g, '-')}-${app.date}.ics`);
      });
    });
    list.querySelectorAll('[data-del-app]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Seguro que deseas eliminar esta cita?')) return;
        const id = btn.dataset.delApp;
        if (db) await db.from('luci_appointments').delete().eq('id', id);
        state.appointments = state.appointments.filter((a) => a.id !== id);
        saveCache();
        refreshOwnerDashboard();
        showToast('Cita eliminada');
      });
    });
  }

  function renderOwnerReminders() {
    const query = (document.getElementById('searchReminders').value || '').toLowerCase().trim();
    const filtered = state.reminders
      .filter((r) => `${r.clientName} ${r.service} ${r.clientPhone}`.toLowerCase().includes(query))
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

    const list = document.getElementById('remindersList');
    if (!filtered.length) {
      list.innerHTML = `<p class="muted-text">No hay recordatorios programados todavía.</p>`;
      return;
    }

    list.innerHTML = filtered.map((rem) => {
      const diff = daysUntil(rem.nextDate);
      let badgeClass = 'status-ok';
      let badgeText = `En ${diff} días`;
      if (diff < 0) {
        badgeClass = 'status-due';
        badgeText = `Vencido hace ${Math.abs(diff)} d`;
      } else if (diff === 0) {
        badgeClass = 'status-due';
        badgeText = '¡Toca hoy!';
      } else if (diff <= 3) {
        badgeClass = 'status-soon';
        badgeText = `Pronto (${diff} d)`;
      }

      const waUrl = buildWhatsAppURL(rem.clientPhone, rem.message);
      const gmailUrl = buildGmailURL(
        rem.clientEmail || SALON.email,
        `Recordatorio de ${rem.service} — ${SALON.name}`,
        rem.message
      );

      return `
        <article class="record-card">
          <div class="record-header">
            <div>
              <strong>${escapeHTML(rem.clientName)}</strong>
              <div style="font-size:0.86rem;color:var(--plum-700);font-weight:700">${escapeHTML(rem.service)} · Cada ${rem.intervalDays} días</div>
            </div>
            <span class="status-badge ${badgeClass}">${badgeText}</span>
          </div>
          <div class="record-meta">
            <span>🔔 Próximo aviso: <strong>${formatDateES(rem.nextDate)}</strong></span>
            <span>📞 ${escapeHTML(rem.clientPhone)} ${rem.clientEmail ? `· ✉️ ${escapeHTML(rem.clientEmail)}` : ''}</span>
          </div>
          <div class="record-note">“${escapeHTML(rem.message)}”</div>
          <div class="record-actions">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-sm">Enviar WhatsApp</a>
            <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gmail-sm">Enviar Gmail</a>
            <button type="button" class="btn btn-outline-sm" data-cycle-rem="${rem.id}">✓ Enviado (+${rem.intervalDays}d)</button>
            <button type="button" class="btn btn-outline-sm" data-edit-rem="${rem.id}">✏️ Modificar</button>
            <button type="button" class="btn btn-danger-sm" data-del-rem="${rem.id}">Eliminar</button>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-rem]').forEach((btn) => {
      btn.addEventListener('click', () => openReminderModal(btn.dataset.editRem));
    });
    list.querySelectorAll('[data-cycle-rem]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rem = state.reminders.find((r) => r.id === btn.dataset.cycleRem);
        if (!rem) return;
        const baseDate = daysUntil(rem.nextDate) < 0 ? toISODate(new Date()) : rem.nextDate;
        rem.nextDate = addDays(baseDate, rem.intervalDays);
        rem.sent = true;
        if (db) {
          await db
            .from('luci_reminders')
            .update({ next_date: rem.nextDate, sent: true })
            .eq('id', rem.id);
        }
        saveCache();
        refreshOwnerDashboard();
        showToast(`¡Enviado! Próximo recordatorio: ${formatDateES(rem.nextDate)}`);
      });
    });
    list.querySelectorAll('[data-del-rem]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar este recordatorio?')) return;
        const id = btn.dataset.delRem;
        if (db) await db.from('luci_reminders').delete().eq('id', id);
        state.reminders = state.reminders.filter((r) => r.id !== id);
        saveCache();
        refreshOwnerDashboard();
        showToast('Recordatorio eliminado');
      });
    });
  }

  function renderOwnerGallery() {
    const grid = document.getElementById('ownerGalleryGrid');
    grid.innerHTML = state.gallery.map((item) => `
      <article class="gallery-card">
        <div class="gallery-img-wrap" data-lightbox="${item.id}">
          <img src="${item.image}" alt="${escapeHTML(item.service)}" loading="lazy" />
          <span class="gallery-tag">${escapeHTML(item.service)}</span>
        </div>
        <div class="gallery-body">
          <div>
            <strong>${escapeHTML(item.clientName)}</strong>
            <p>${escapeHTML(item.caption || '')}</p>
          </div>
          <button type="button" class="btn btn-danger-sm" data-del-gallery="${item.id}">Eliminar</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.lightbox));
    });
    grid.querySelectorAll('[data-del-gallery]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar esta foto de la galería?')) return;
        const id = btn.dataset.delGallery;
        if (db) await db.from('luci_gallery').delete().eq('id', id);
        state.gallery = state.gallery.filter((g) => g.id !== id);
        saveCache();
        refreshOwnerDashboard();
        renderPublicGallery();
        showToast('Foto eliminada');
      });
    });
  }

  function renderOwnerSettingsAndPrices() {
    // Horario y ubicación
    document.getElementById('editScheduleText').value = state.scheduleText || '';
    document.getElementById('editLocationText').value = state.locationText || '';
    document.getElementById('editMapsUrl').value = state.mapsUrl || '';

    // Precios
    const srvContainer = document.getElementById('adminServicesList');
    srvContainer.innerHTML = state.services.map((srv) => `
      <div class="admin-item-row" data-srv-row="${srv.id}">
        <input type="text" value="${escapeHTML(srv.name)}" class="adm-srv-name" aria-label="Nombre del servicio" />
        <input type="text" value="${escapeHTML(srv.price)}" class="adm-srv-price" aria-label="Precio" />
        <input type="text" value="${escapeHTML(srv.duration)}" class="adm-srv-dur" aria-label="Duración" />
        <button type="button" class="btn btn-primary btn-sm" data-save-srv="${srv.id}">Guardar</button>
      </div>
    `).join('');

    srvContainer.querySelectorAll('[data-save-srv]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const row = srvContainer.querySelector(`[data-srv-row="${btn.dataset.saveSrv}"]`);
        const srv = state.services.find((s) => s.id === btn.dataset.saveSrv);
        if (!srv || !row) return;
        srv.name = row.querySelector('.adm-srv-name').value.trim() || srv.name;
        srv.price = row.querySelector('.adm-srv-price').value.trim() || srv.price;
        srv.duration = row.querySelector('.adm-srv-dur').value.trim() || srv.duration;

        if (db) {
          await db
            .from('luci_services')
            .update({ name: srv.name, price: srv.price, duration: srv.duration })
            .eq('id', srv.id);
        }
        saveCache();
        renderServices();
        showToast(`Servicio "${srv.name}" actualizado (${srv.price}) en la nube`);
      });
    });

    // FAQs
    const faqContainer = document.getElementById('adminFaqList');
    faqContainer.innerHTML = state.faqs.map((f) => `
      <div class="admin-faq-row">
        <div>
          <strong>${escapeHTML(f.question)}</strong>
          <div style="font-size:0.8rem;color:var(--plum-700);font-weight:600">Palabras clave: ${escapeHTML(f.keywords)}</div>
          <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px">${escapeHTML(f.answer === 'DYNAMIC_PRICES' ? '(Lista automática de precios actuales)' : f.answer)}</div>
        </div>
        ${f.answer === 'DYNAMIC_PRICES' ? '' : `<button type="button" class="btn btn-danger-sm" data-del-faq="${f.id}">Eliminar</button>`}
      </div>
    `).join('');

    faqContainer.querySelectorAll('[data-del-faq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delFaq;
        if (db) await db.from('luci_faqs').delete().eq('id', id);
        state.faqs = state.faqs.filter((f) => f.id !== id);
        saveCache();
        renderOwnerSettingsAndPrices();
        renderChatChips();
        showToast('Respuesta eliminada');
      });
    });
  }

  // =========================================================================
  // MODALES
  // =========================================================================
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function openEditAppointment(id) {
    const app = state.appointments.find((a) => a.id === id);
    if (!app) return;
    document.getElementById('editAppId').value = app.id;
    document.getElementById('editAppName').value = app.clientName;
    document.getElementById('editAppPhone').value = app.clientPhone;
    document.getElementById('editAppEmail').value = app.clientEmail || '';
    document.getElementById('editAppService').value = app.service;
    document.getElementById('editAppDate').value = app.date;
    document.getElementById('editAppTime').value = app.time;
    document.getElementById('editAppStatus').value = app.status;
    document.getElementById('editAppNotes').value = app.notes || '';
    openModal('editAppointmentModal');
  }

  function openReminderModal(id = null) {
    const form = document.getElementById('reminderForm');
    form.reset();
    if (id) {
      const rem = state.reminders.find((r) => r.id === id);
      if (!rem) return;
      document.getElementById('reminderModalTitle').textContent = 'Modificar Recordatorio';
      document.getElementById('remId').value = rem.id;
      document.getElementById('remClientName').value = rem.clientName;
      document.getElementById('remClientPhone').value = rem.clientPhone;
      document.getElementById('remClientEmail').value = rem.clientEmail || '';
      document.getElementById('remService').value = rem.service;
      document.getElementById('remInterval').value = rem.intervalDays;
      document.getElementById('remNextDate').value = rem.nextDate;
      document.getElementById('remMessage').value = rem.message;
    } else {
      document.getElementById('reminderModalTitle').textContent = 'Nuevo Recordatorio de Retoque';
      document.getElementById('remId').value = '';
      document.getElementById('remInterval').value = 21;
      document.getElementById('remNextDate').value = addDays(toISODate(new Date()), 21);
      document.getElementById('remMessage').value = `Hola 💅✨ Soy ${SALON.owner} de ${SALON.name}. Te recuerdo que ya pronto toca tu retoque/recorte de uñas. ¿Te agendo cita?`;
    }
    openModal('reminderModal');
  }

  // =========================================================================
  // ASISTENTE VIRTUAL / CHAT
  // =========================================================================
  function getPriceSummaryText() {
    const lines = state.services.map((s) => `• ${s.name}: ${s.price}`).join('\n');
    return `Estos son nuestros precios actuales en ${SALON.name}:\n${lines}\n\n¿Te gustaría reservar tu cita?`;
  }

  function addChatMessage(text, sender = 'bot') {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.innerHTML = escapeHTML(text).replace(/\n/g, '<br>');
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  function answerUserQuestion(query) {
    const normalized = query.toLowerCase();
    if (normalized.includes('horario') || normalized.includes('abierto')) {
      return `Nuestro horario en ${SALON.name} es: ${state.scheduleText}.`;
    }
    if (normalized.includes('ubicacion') || normalized.includes('ubicación') || normalized.includes('direccion') || normalized.includes('dirección') || normalized.includes('donde')) {
      return `Estamos en: ${state.locationText}. Puedes abrir Google Maps desde la sección Contacto o escribirnos al 613 369 630.`;
    }
    for (const faq of state.faqs) {
      const words = faq.keywords.split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
      if (words.some((w) => normalized.includes(w))) {
        return faq.answer === 'DYNAMIC_PRICES' ? getPriceSummaryText() : faq.answer;
      }
    }
    return `¡Gracias por escribir a ${SALON.name}! 💅 Para atención directa escribe a Carolina López por WhatsApp al 613 369 630 o al correo cl1820508@gmail.com.`;
  }

  function renderChatChips() {
    const chips = document.getElementById('chatQuickChips');
    chips.innerHTML = state.faqs.slice(0, 5).map((f) => `
      <button type="button" class="chip-btn" data-chat-q="${escapeHTML(f.question)}">${escapeHTML(f.question)}</button>
    `).join('');

    chips.querySelectorAll('[data-chat-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.chatQ;
        addChatMessage(q, 'user');
        setTimeout(() => addChatMessage(answerUserQuestion(q), 'bot'), 220);
      });
    });
  }

  function readAndCompressImage(file, maxWidth = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function refreshClientView() {
    renderServices();
    renderPublicGallery();
    renderClientCalendar();
    renderPublicContactInfo();
  }

  function refreshOwnerDashboard() {
    renderOwnerKPIs();
    renderOwnerCalendar();
    renderOwnerAppointments();
    renderOwnerReminders();
    renderOwnerGallery();
    renderOwnerSettingsAndPrices();
  }

  // =========================================================================
  // EVENTOS PRINCIPALES
  // =========================================================================
  function initEvents() {
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('navLinks').classList.toggle('open');
    });
    document.querySelectorAll('#navLinks a, #brandHomeLink').forEach((a) => {
      a.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('open');
        if (!document.getElementById('ownerDashboard').classList.contains('hidden')) {
          showClientView();
        }
      });
    });

    // Acceso Dueña únicamente por enlace directo (#carolina o ?panel=carolina)
    window.addEventListener('hashchange', checkOwnerRoute);

    document.getElementById('ownerLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = document.getElementById('ownerPinInput').value.trim();
      if (entered === String(state.ownerPin || '1234')) {
        isOwnerAuthenticated = true;
        closeModal('ownerLoginModal');
        showOwnerDashboard();
        showToast('Bienvenida, Carolina 👑');
      } else {
        document.getElementById('ownerLoginError').classList.remove('hidden');
      }
    });

    document.querySelectorAll('[data-close-modal="ownerLoginModal"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isOwnerAuthenticated) clearOwnerRouteFromURL();
      });
    });

    document.getElementById('backToClientViewBtn').addEventListener('click', showClientView);
    document.getElementById('logoutOwnerBtn').addEventListener('click', () => {
      isOwnerAuthenticated = false;
      showClientView();
      showToast('Sesión de dueña cerrada');
    });

    // Guardar horario y ubicación en Supabase
    document.getElementById('salonInfoForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.scheduleText = document.getElementById('editScheduleText').value.trim();
      state.locationText = document.getElementById('editLocationText').value.trim();
      state.mapsUrl = document.getElementById('editMapsUrl').value.trim();

      if (db) {
        await db.from('luci_settings').upsert({
          id: 'main',
          owner_pin: state.ownerPin,
          schedule_text: state.scheduleText,
          location_text: state.locationText,
          maps_url: state.mapsUrl,
          updated_at: new Date().toISOString(),
        });
      }
      saveCache();
      renderPublicContactInfo();
      showToast('Horario y ubicación guardados en la nube ☁️');
    });

    // Cambiar PIN en Supabase
    document.getElementById('changePinForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPin = document.getElementById('newOwnerPin').value.trim();
      if (newPin.length < 4) return;
      state.ownerPin = newPin;
      if (db) {
        await db.from('luci_settings').upsert({
          id: 'main',
          owner_pin: newPin,
          schedule_text: state.scheduleText,
          location_text: state.locationText,
          maps_url: state.mapsUrl,
          updated_at: new Date().toISOString(),
        });
      }
      saveCache();
      e.target.reset();
      showToast('PIN actualizado en la nube 🔒');
    });

    // Exportar todas las citas a .ICS
    document.getElementById('exportAllIcsBtn').addEventListener('click', () => {
      const activeApps = state.appointments.filter((a) => a.status !== 'Cancelada');
      if (!activeApps.length) {
        showToast('No hay citas activas para exportar');
        return;
      }
      downloadICS(activeApps, `agenda-carolina-luci-nail-${toISODate(new Date())}.ics`);
    });

    // Fecha mínima (hoy) en formulario de clienta
    const dateInput = document.getElementById('appointmentDate');
    dateInput.min = toISODate(new Date());
    dateInput.value = clientSelectedISO;

    // RESERVA DE CLIENTA -> guarda en Supabase (calendario de Carolina en tiempo real)
    document.getElementById('bookingForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const chosenDate = document.getElementById('appointmentDate').value;
      const chosenTime = document.getElementById('appointmentTime').value;

      const slotTaken = state.appointments.some(
        (a) => a.date === chosenDate && a.time === chosenTime && a.status !== 'Cancelada'
      );
      if (slotTaken) {
        showToast(`La hora ${chosenTime} del ${formatDateES(chosenDate)} ya está ocupada. Elige otra hora.`);
        return;
      }

      const serviceName = document.getElementById('serviceSelect').value;
      const srvObj = state.services.find((s) => s.name === serviceName);
      const reminderDays = Number(document.getElementById('reminderInterval').value);

      const newApp = {
        id: `app-${Date.now()}`,
        clientName: document.getElementById('clientName').value.trim(),
        clientPhone: document.getElementById('clientPhone').value.trim(),
        clientEmail: document.getElementById('clientEmail').value.trim(),
        service: serviceName,
        price: srvObj ? srvObj.price : '',
        date: chosenDate,
        time: chosenTime,
        status: 'Pendiente',
        reminderDays,
        notes: document.getElementById('appointmentNotes').value.trim(),
      };

      if (db) {
        const { error } = await db.from('luci_appointments').insert({
          id: newApp.id,
          client_name: newApp.clientName,
          client_phone: newApp.clientPhone,
          client_email: newApp.clientEmail,
          service: newApp.service,
          price: newApp.price,
          appointment_date: newApp.date,
          appointment_time: newApp.time,
          status: newApp.status,
          reminder_days: newApp.reminderDays,
          notes: newApp.notes,
        });
        if (error) {
          console.error('Error guardando cita:', error);
          showToast('Error al guardar en la nube. Intenta de nuevo.');
          return;
        }
      }

      state.appointments.push(newApp);

      if (reminderDays > 0) {
        const newRem = {
          id: `rem-${Date.now()}`,
          appointmentId: newApp.id,
          clientName: newApp.clientName,
          clientPhone: newApp.clientPhone,
          clientEmail: newApp.clientEmail,
          service: `Retoque de ${newApp.service}`,
          intervalDays: reminderDays,
          nextDate: addDays(newApp.date, reminderDays),
          sent: false,
          message: `Hola ${newApp.clientName} 💅✨ Soy ${SALON.owner} de ${SALON.name}. Han pasado ${reminderDays} días desde tu ${newApp.service} y ya toca tu retoque/recorte. ¿Reservamos tu nueva cita?`,
        };
        if (db) {
          await db.from('luci_reminders').insert({
            id: newRem.id,
            appointment_id: newRem.appointmentId,
            client_name: newRem.clientName,
            client_phone: newRem.clientPhone,
            client_email: newRem.clientEmail,
            service: newRem.service,
            interval_days: newRem.intervalDays,
            next_date: newRem.nextDate,
            sent: false,
            message: newRem.message,
          });
        }
        state.reminders.push(newRem);
      }

      saveCache();
      clientSelectedISO = newApp.date;
      ownerSelectedISO = newApp.date;
      const [y, m] = newApp.date.split('-').map(Number);
      clientCalDate = new Date(y, m - 1, 1);
      ownerCalDate = new Date(y, m - 1, 1);
      renderClientCalendar();

      const ownerMsg = appointmentMessage(newApp);
      const clientReceipt = clientReceiptMessage(newApp);
      const code = newApp.id.slice(-6).toUpperCase();
      const ownerWaUrl = buildWhatsAppURL(SALON.phoneIntl, ownerMsg);

      document.getElementById('postBookingTitle').textContent = `¡Gracias de corazón, ${newApp.clientName}! 💖 Tu cita está reservada`;
      document.getElementById('postBookingWelcome').textContent =
        `Será un placer atenderte en ${SALON.name}. Ya guardamos tu cita en el calendario de Carolina y ahora te llevamos a su WhatsApp para enviársela.`;
      document.getElementById('postBookingSummary').innerHTML = `
        <div><strong>Código de reserva:</strong> #${escapeHTML(code)}</div>
        <div><strong>Servicio:</strong> ${escapeHTML(newApp.service)} (${escapeHTML(newApp.price || '')})</div>
        <div><strong>Fecha y hora:</strong> ${escapeHTML(formatDateES(newApp.date))} a las <strong>${escapeHTML(newApp.time)}</strong></div>
        <div><strong>Atiende:</strong> ${SALON.owner} · WhatsApp ${SALON.phoneRaw}</div>
      `;

      document.getElementById('pbWhatsappSalon').href = ownerWaUrl;
      document.getElementById('pbWhatsappClient').href = buildWhatsAppURL(newApp.clientPhone, clientReceipt);
      document.getElementById('pbGmailClient').href = buildGmailURL(
        newApp.clientEmail || SALON.email,
        `Comprobante de tu cita en ${SALON.name} (#${code})`,
        clientReceipt,
        newApp.clientEmail ? SALON.email : ''
      );
      document.getElementById('pbGcal').href = buildGoogleCalendarURL(newApp);
      document.getElementById('pbIcsBtn').onclick = () => downloadICS(newApp, `cita-luci-nail-${newApp.date}.ics`);
      document.getElementById('pbCopyReceiptBtn').onclick = async () => {
        try {
          await navigator.clipboard.writeText(clientReceipt);
          showToast('Comprobante copiado al portapapeles 📋');
        } catch {
          showToast('Selecciona y copia el comprobante en pantalla');
        }
      };

      const box = document.getElementById('postBookingBox');
      box.classList.remove('hidden');
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      e.target.reset();
      document.getElementById('appointmentDate').value = clientSelectedISO;
      document.getElementById('appointmentTime').value = '10:30';
      showToast('¡Cita reservada! Abriendo WhatsApp de Carolina... 💬💅');

      // Abrir automáticamente el WhatsApp de la dueña con el mensaje agradable y la reserva
      setTimeout(() => {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (isMobile) {
          window.location.href = ownerWaUrl;
        } else {
          const win = window.open(ownerWaUrl, '_blank', 'noopener,noreferrer');
          if (!win) window.location.href = ownerWaUrl;
        }
      }, 900);
    });

    // Navegación calendario clienta
    document.getElementById('clientPrevMonthBtn').addEventListener('click', () => {
      clientCalDate.setMonth(clientCalDate.getMonth() - 1);
      renderClientCalendar();
    });
    document.getElementById('clientNextMonthBtn').addEventListener('click', () => {
      clientCalDate.setMonth(clientCalDate.getMonth() + 1);
      renderClientCalendar();
    });
    document.getElementById('clientTodayBtn').addEventListener('click', () => {
      clientCalDate = new Date();
      clientSelectedISO = toISODate(new Date());
      document.getElementById('appointmentDate').value = clientSelectedISO;
      renderClientCalendar();
    });

    // Navegación calendario dueña
    document.getElementById('ownerPrevMonthBtn').addEventListener('click', () => {
      ownerCalDate.setMonth(ownerCalDate.getMonth() - 1);
      renderOwnerCalendar();
    });
    document.getElementById('ownerNextMonthBtn').addEventListener('click', () => {
      ownerCalDate.setMonth(ownerCalDate.getMonth() + 1);
      renderOwnerCalendar();
    });
    document.getElementById('ownerTodayBtn').addEventListener('click', () => {
      ownerCalDate = new Date();
      ownerSelectedISO = toISODate(new Date());
      renderOwnerCalendar();
    });

    // Tabs del panel dueña
    document.querySelectorAll('.owner-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.owner-tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.owner-tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.ownerTab).classList.add('active');
      });
    });

    // Editar cita en Supabase
    document.getElementById('editAppointmentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('editAppId').value;
      const app = state.appointments.find((a) => a.id === id);
      if (!app) return;
      const serviceName = document.getElementById('editAppService').value;
      const srvObj = state.services.find((s) => s.name === serviceName);

      app.clientName = document.getElementById('editAppName').value.trim();
      app.clientPhone = document.getElementById('editAppPhone').value.trim();
      app.clientEmail = document.getElementById('editAppEmail').value.trim();
      app.service = serviceName;
      app.price = srvObj ? srvObj.price : app.price;
      app.date = document.getElementById('editAppDate').value;
      app.time = document.getElementById('editAppTime').value;
      app.status = document.getElementById('editAppStatus').value;
      app.notes = document.getElementById('editAppNotes').value.trim();

      if (db) {
        await db.from('luci_appointments').update({
          client_name: app.clientName,
          client_phone: app.clientPhone,
          client_email: app.clientEmail,
          service: app.service,
          price: app.price,
          appointment_date: app.date,
          appointment_time: app.time,
          status: app.status,
          notes: app.notes,
        }).eq('id', app.id);
      }

      saveCache();
      closeModal('editAppointmentModal');
      refreshOwnerDashboard();
      showToast('Cita actualizada en la nube ☁️');
    });

    // Crear / editar recordatorio en Supabase
    document.getElementById('openNewReminderBtn').addEventListener('click', () => openReminderModal());
    document.getElementById('reminderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('remId').value;
      const payload = {
        clientName: document.getElementById('remClientName').value.trim(),
        clientPhone: document.getElementById('remClientPhone').value.trim(),
        clientEmail: document.getElementById('remClientEmail').value.trim(),
        service: document.getElementById('remService').value.trim(),
        intervalDays: Number(document.getElementById('remInterval').value),
        nextDate: document.getElementById('remNextDate').value,
        message: document.getElementById('remMessage').value.trim(),
      };

      if (id) {
        const rem = state.reminders.find((r) => r.id === id);
        if (rem) Object.assign(rem, payload);
        if (db) {
          await db.from('luci_reminders').update({
            client_name: payload.clientName,
            client_phone: payload.clientPhone,
            client_email: payload.clientEmail,
            service: payload.service,
            interval_days: payload.intervalDays,
            next_date: payload.nextDate,
            message: payload.message,
          }).eq('id', id);
        }
        showToast('Recordatorio actualizado en la nube');
      } else {
        const newRem = { id: `rem-${Date.now()}`, sent: false, ...payload };
        if (db) {
          await db.from('luci_reminders').insert({
            id: newRem.id,
            client_name: newRem.clientName,
            client_phone: newRem.clientPhone,
            client_email: newRem.clientEmail,
            service: newRem.service,
            interval_days: newRem.intervalDays,
            next_date: newRem.nextDate,
            sent: false,
            message: newRem.message,
          });
        }
        state.reminders.push(newRem);
        showToast('Nuevo recordatorio guardado en la nube');
      }
      saveCache();
      closeModal('reminderModal');
      refreshOwnerDashboard();
    });

    // Filtros galería pública
    document.querySelectorAll('#galleryFilters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#galleryFilters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeGalleryFilter = btn.dataset.filter;
        renderPublicGallery();
      });
    });

    // Subir foto a galería (Supabase)
    document.getElementById('openUploadGalleryBtn').addEventListener('click', () => openModal('galleryUploadModal'));
    document.getElementById('galleryUploadForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('galImageFile').files[0];
      if (!file) return;
      try {
        const dataUrl = await readAndCompressImage(file);
        const newItem = {
          id: `gal-${Date.now()}`,
          clientName: document.getElementById('galClientName').value.trim(),
          service: document.getElementById('galService').value,
          caption: document.getElementById('galCaption').value.trim(),
          image: dataUrl,
        };
        if (db) {
          await db.from('luci_gallery').insert({
            id: newItem.id,
            client_name: newItem.clientName,
            service: newItem.service,
            caption: newItem.caption,
            image_url: newItem.image,
          });
        }
        state.gallery.unshift(newItem);
        saveCache();
        e.target.reset();
        closeModal('galleryUploadModal');
        refreshOwnerDashboard();
        renderPublicGallery();
        showToast('¡Foto publicada en la nube y visible en la galería!');
      } catch {
        showToast('No se pudo procesar la imagen.');
      }
    });

    // Buscadores y filtros dueña
    document.getElementById('searchAppointments').addEventListener('input', renderOwnerAppointments);
    document.getElementById('filterStatus').addEventListener('change', renderOwnerAppointments);
    document.getElementById('searchReminders').addEventListener('input', renderOwnerReminders);

    // Añadir FAQ en Supabase
    document.getElementById('addFaqForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newFaq = {
        id: `faq-${Date.now()}`,
        keywords: document.getElementById('newFaqKeyword').value.trim(),
        question: document.getElementById('newFaqQuestion').value.trim(),
        answer: document.getElementById('newFaqAnswer').value.trim(),
      };
      if (db) await db.from('luci_faqs').insert(newFaq);
      state.faqs.push(newFaq);
      saveCache();
      e.target.reset();
      renderOwnerSettingsAndPrices();
      renderChatChips();
      showToast('Nueva respuesta guardada en la nube');
    });

    // Respaldo y sincronización manual
    document.getElementById('exportDataBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo-luci-nail-${toISODate(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Copia de seguridad descargada');
    });

    document.getElementById('syncCloudBtn').addEventListener('click', () => {
      syncFromSupabase(false);
    });

    // Cerrar modales
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
      });
    });

    // Chat flotante
    const chatPanel = document.getElementById('chatPanel');
    document.getElementById('chatToggleBtn').addEventListener('click', () => {
      chatPanel.classList.toggle('hidden');
    });
    document.getElementById('chatCloseBtn').addEventListener('click', () => {
      chatPanel.classList.add('hidden');
    });
    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      addChatMessage(text, 'user');
      input.value = '';
      setTimeout(() => addChatMessage(answerUserQuestion(text), 'bot'), 240);
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    refreshClientView();
    initEvents();
    bind3DTilt(document);
    renderChatChips();
    addChatMessage(
      `¡Hola! 💅 Bienvenida a ${SALON.name} de ${SALON.owner}. Pregúntame por precios, horario, ubicación, citas o retoques.`,
      'bot'
    );
    await syncFromSupabase(true);
    subscribeRealtime();
    checkOwnerRoute();
  });
})();
