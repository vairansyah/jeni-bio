document.addEventListener('DOMContentLoaded', () => {
  // 1. EFEK 3D TILT & SPOTLIGHT
  const card = document.getElementById('spotlight-card');
  if (card) {
    const tilt = (x, y) => {
      const r = card.getBoundingClientRect();
      const px = x - r.left;
      const py = y - r.top;
      card.style.setProperty('--mouse-x', `${px}px`);
      card.style.setProperty('--mouse-y', `${py}px`);
      const rx = ((py - r.height / 2) / (r.height / 2)) * -4;
      const ry = ((px - r.width / 2) / (r.width / 2)) * 4;
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    
    card.addEventListener('mousemove', e => tilt(e.clientX, e.clientY));
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
    card.addEventListener('touchmove', e => {
      if (e.touches && e.touches[0]) {
        tilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    card.addEventListener('touchend', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }
  
  // 2. MESIN KETIK (TYPEWRITER)
  const roles = [
    "Siswa 11 PPLG 2 • SMKN 4 Tasikmalaya",
    "HTML • CSS • Desain",
    "Frontend Web Learner"
  ];
  const tw = document.getElementById('typewriter');
  let rIdx = 0;
  let cIdx = 0;
  let del = false;
  
  function typeLoop() {
    if (!tw) return;
    const word = roles[rIdx];
    tw.textContent = del ? word.slice(0, --cIdx) : word.slice(0, ++cIdx);
    let speed = del ? 40 : 85;
    
    if (!del && cIdx === word.length) {
      speed = 2000;
      del = true;
    } else if (del && cIdx === 0) {
      del = false;
      rIdx = (rIdx + 1) % roles.length;
      speed = 400;
    }
    setTimeout(typeLoop, speed);
  }
  typeLoop();
  
  // 3. NOTIFIKASI TOAST
  const toast = document.getElementById('toast');
  let timer;
  
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2500);
  }
  
  // 4. MODAL KONTAK JENI VAIRANSYAH & SIMPAN VCARD (.VCF)
  const modal = document.getElementById('contact-modal');
  const openBtn = document.getElementById('open-contact-btn');
  const closeBtn = document.getElementById('close-modal-btn');
  
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  };
  
  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      const list = document.querySelector('.contact-list');
      if (list && !document.getElementById('download-vcf-btn')) {
        const vcf = document.createElement('button');
        vcf.type = 'button';
        vcf.id = 'download-vcf-btn';
        vcf.className = 'btn-gold';
        vcf.style.cssText = 'width:100%; margin-top:10px;';
        vcf.innerHTML = '<i class="fa-solid fa-download"></i> <span>Simpan Kontak Jeni (.vcf)</span>';
        vcf.onclick = () => {
          const data = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            'FN:Jeni Vairansyah',
            'ORG:SMKN 4 Kota Tasikmalaya',
            'TITLE:11 PPLG 2',
            'TEL;TYPE=CELL:+6285942508439',
            'EMAIL:rambutbuuk@gmail.com',
            'END:VCARD'
          ].join('\n');
          const blob = new Blob([data], { type: 'text/vcard' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'Jeni_Vairansyah.vcf';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast('Kontak Jeni Vairansyah berhasil diunduh!');
        };
        list.appendChild(vcf);
      }
    });
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }
  
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }
  
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeModal();
    }
  });
  
  // 5. SALIN NOMOR/EMAIL & BAGIKAN PROFIL
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy');
      if (val && navigator.clipboard) {
        navigator.clipboard.writeText(val).then(() => showToast('Tersalin: ' + val));
      }
    });
  });
  
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      if (navigator.share) {
        navigator.share({
          title: document.title,
          url: window.location.href
        }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).then(() => showToast('Link profil disalin!'));
      }
    });
  }

  // 6. PERPINDAHAN HALAMAN PROFIL <-> MATERI PPLG (SATU PER SATU)
  const profileView = document.getElementById('profile-view');
  const materiView = document.getElementById('materi-view');
  const backBtnTop = document.getElementById('back-to-profile-btn');
  const backBtnBottom = document.getElementById('back-to-profile-bottom');
  const allMateriCards = document.querySelectorAll('.materi-card');

  document.querySelectorAll('[data-open-materi]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      const targetId = trigger.getAttribute('data-open-materi');
      if (profileView && materiView) {
        profileView.classList.add('hidden');
        materiView.classList.remove('hidden');

        if (targetId === 'materi-top') {
          allMateriCards.forEach(c => c.classList.remove('hidden'));
        } else {
          allMateriCards.forEach(c => {
            if (c.id === targetId) {
              c.classList.remove('hidden');
            } else {
              c.classList.add('hidden');
            }
          });
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  const showProfile = () => {
    if (profileView && materiView) {
      materiView.classList.add('hidden');
      profileView.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (backBtnTop) backBtnTop.addEventListener('click', showProfile);
  if (backBtnBottom) backBtnBottom.addEventListener('click', showProfile);
});