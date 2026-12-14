/* =========================================================
       EASY-TO-EDIT EVENT CONFIGURATION
       Update time, venue, or musicPath here whenever finalized.
    ========================================================== */
    const EVENT_CONFIG = {
      title: 'Walima Celebration of Muhammad Awais Yousaf',
      hosts: 'Mr. Yousaf & Mrs. Yousaf',
      dateDisplay: 'Sunday, 27 December 2026',
      isoDate: '2026-12-27T13:00:00',
      timeDisplay: '1:00 PM – 4:00 PM',
      venueDisplay: 'Crystal Grand Marquee',
      venueAddress: 'CM8C+H3P, Multan Road, Ala Abad Colony, Bahawalpur, 63100, Pakistan.',
      musicPath: 'audio/walima-music.mp3',
    };

    // Initialize Lucide icons
    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Apply config to DOM
    document.getElementById('detail-date').textContent = EVENT_CONFIG.dateDisplay;
    document.getElementById('detail-time').textContent = EVENT_CONFIG.timeDisplay;
    document.getElementById('detail-venue').textContent = EVENT_CONFIG.venueDisplay;

    /* =========================================================
       FLOATING GOLDEN PARTICLES
    ========================================================== */
    (function initParticles() {
      const canvas = document.getElementById('particles-canvas');
      const ctx = canvas.getContext('2d');
      let width = (canvas.width = window.innerWidth);
      let height = (canvas.height = window.innerHeight);

      window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      });

      const count = Math.min(48, Math.floor((width * height) / 28000));
      const particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vy: -(Math.random() * 0.35 + 0.12),
        vx: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.55 + 0.2,
        pulse: Math.random() * Math.PI * 2,
      }));

      function draw() {
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.pulse += 0.02;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          const a = p.alpha * (0.65 + 0.35 * Math.sin(p.pulse));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(216, 190, 139, ${a.toFixed(3)})`;
          ctx.fill();
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
    })();

    /* =========================================================
       BACKGROUND MUSIC CONTROLLER
       - Starts ONLY on user interaction
       - Uses replaceable audio/walima-music.mp3 if available,
         or falls back to gentle Web Audio ambient chime/pad
    ========================================================== */
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const musicStatusLabel = document.getElementById('music-status-label');
    const bgAudio = document.getElementById('bg-music');

    let isMusicPlaying = false;
    let audioCtx = null;
    let synthInterval = null;
    let masterGain = null;

    function startAmbientSynth() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.14, audioCtx.currentTime + 1.2);
      masterGain.connect(audioCtx.destination);

      // Serene D-minor / Hijaz-inspired gentle harp notes
      const notes = [293.66, 329.63, 349.23, 440.0, 466.16, 554.37, 587.33];
      let step = 0;

      const playNote = () => {
        if (!isMusicPlaying || !audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        const freq = notes[step % notes.length];
        step += (step % 3 === 0 ? 2 : 1);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.28, now + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.5);
      };

      playNote();
      synthInterval = setInterval(playNote, 1500);
    }

    function stopAmbientSynth() {
      if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
      }
      if (masterGain && audioCtx) {
        try {
          masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
        } catch (_) {}
      }
    }

    function updateMusicUI(playing) {
      isMusicPlaying = playing;
      musicToggleBtn.setAttribute('aria-pressed', String(playing));
      musicToggleBtn.classList.toggle('music-playing', playing);
      musicStatusLabel.textContent = playing ? 'Music On' : 'Music Off';
    }

    async function toggleMusic(forcePlay) {
      const targetPlay = typeof forcePlay === 'boolean' ? forcePlay : !isMusicPlaying;
      if (targetPlay) {
        try {
          if (bgAudio && bgAudio.getAttribute('src')) {
            await bgAudio.play();
            updateMusicUI(true);
            return;
          }
        } catch (_) {
          // Audio file not present or blocked: gracefully use ambient Web Audio synth
        }
        startAmbientSynth();
        updateMusicUI(true);
      } else {
        if (bgAudio && !bgAudio.paused) {
          bgAudio.pause();
        }
        stopAmbientSynth();
        updateMusicUI(false);
      }
    }

    musicToggleBtn.addEventListener('click', () => toggleMusic());

    /* =========================================================
       CINEMATIC OPENING SCREEN TRANSITION
    ========================================================== */
    const openingScreen = document.getElementById('opening-screen');
    const openBtn = document.getElementById('open-invitation-btn');
    const mainInvitation = document.getElementById('main-invitation');
    const floatingControls = document.getElementById('floating-controls');
    const replayIntroBtn = document.getElementById('replay-intro-btn');

    openBtn.addEventListener('click', () => {
      openingScreen.classList.add('is-opening');
      mainInvitation.classList.add('is-visible');
      floatingControls.classList.remove('opacity-0', 'pointer-events-none');

      // Start gentle background music on user click
      if (!isMusicPlaying) {
        toggleMusic(true);
      }

      setTimeout(() => {
        openingScreen.classList.add('is-dismissed');
      }, 1150);
    });

    replayIntroBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      openingScreen.classList.remove('is-dismissed', 'is-opening');
    });

    /* =========================================================
       SCROLL REVEAL OBSERVER
    ========================================================== */
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        });
      },
      { threshold: 0.14 }
    );
    document.querySelectorAll('.reveal-section').forEach((el) => observer.observe(el));

    /* =========================================================
       COUNTDOWN TO SUNDAY, 27 DECEMBER 2026
    ========================================================== */
    function updateCountdown() {
      const target = new Date(EVENT_CONFIG.isoDate).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
      document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
      document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
      document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* =========================================================
       ADD TO CALENDAR (.ICS DOWNLOAD)
    ========================================================== */
    document.getElementById('download-ics-btn').addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Walima Invitation//Muhammad Awais Yousaf//EN',
        'BEGIN:VEVENT',
        'UID:walima-awais-yousaf-20261227@invitation',
        'DTSTAMP:20261214T120000Z',
        'DTSTART:20261227T130000',
        'DTEND:20261227T160000',
        `SUMMARY:${EVENT_CONFIG.title}`,
        `DESCRIPTION:With the Blessings of Allah, ${EVENT_CONFIG.hosts} request the pleasure of your company at the Walima Celebration in honour of Muhammad Awais Yousaf (${EVENT_CONFIG.timeDisplay}).`,
        `LOCATION:${EVENT_CONFIG.venueDisplay}, ${EVENT_CONFIG.venueAddress}`,
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Walima-Muhammad-Awais-Yousaf.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    /* =========================================================
       RSVP & BLESSINGS FORM
    ========================================================== */
    const rsvpForm = document.getElementById('rsvp-form');
    const rsvpConfirmBox = document.getElementById('rsvp-confirmation');
    const rsvpConfirmText = document.getElementById('rsvp-confirmation-text');

    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('guest-name').value.trim();
      const count = document.getElementById('guest-count').value;
      const dua = document.getElementById('guest-dua').value.trim();

      if (!name) return;

      try {
        const saved = JSON.parse(localStorage.getItem('walima_rsvp') || '[]');
        saved.push({ name, count, dua, timestamp: new Date().toISOString() });
        localStorage.setItem('walima_rsvp', JSON.stringify(saved));
      } catch (_) {}

      rsvpConfirmText.textContent = `Thank you, ${name} (${count} ${count === '1' ? 'Guest' : 'Guests'}). Your warm wishes for Muhammad Awais Yousaf have been recorded.`;
      rsvpConfirmBox.classList.remove('hidden');
      rsvpForm.reset();
    });
