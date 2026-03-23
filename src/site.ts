// ─── Mobile Menu ────────────────────────────────────────────────────────────
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');

function openMenu() {
  mobileMenu?.classList.remove('hidden');
  mobileMenu?.classList.add('flex');
  if (menuIcon) menuIcon.textContent = 'close';
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  mobileMenu?.classList.add('hidden');
  mobileMenu?.classList.remove('flex');
  if (menuIcon) menuIcon.textContent = 'menu';
  document.body.style.overflow = '';
}

menuBtn?.addEventListener('click', () => {
  mobileMenu?.classList.contains('flex') ? closeMenu() : openMenu();
});

mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

// ─── Scroll Reveal ───────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('active');
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ─── Gallery Lightbox ────────────────────────────────────────────────────────
const galleryItems = Array.from(document.querySelectorAll<HTMLElement>('[data-lightbox]'));

if (galleryItems.length > 0) {
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.className =
    'hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-sm items-center justify-center p-4';
  lb.innerHTML = `
    <button id="lb-close" class="absolute top-6 right-6 text-white hover:text-rose transition-colors z-10">
      <span class="material-symbols-outlined text-4xl">close</span>
    </button>
    <button id="lb-prev" class="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-rose transition-colors z-10">
      <span class="material-symbols-outlined text-5xl">chevron_left</span>
    </button>
    <button id="lb-next" class="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-rose transition-colors z-10">
      <span class="material-symbols-outlined text-5xl">chevron_right</span>
    </button>
    <div class="flex flex-col items-center gap-4 max-w-5xl w-full">
      <img id="lb-img" src="" alt="" class="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl" />
      <p id="lb-label" class="text-white font-serif italic text-xl"></p>
    </div>
  `;
  document.body.appendChild(lb);

  let current = 0;

  function openLightbox(index: number) {
    current = index;
    const item = galleryItems[index];
    const img = item.querySelector('img') as HTMLImageElement;
    const label = item.querySelector('.gallery-label')?.textContent ?? '';
    (document.getElementById('lb-img') as HTMLImageElement).src = img.src.replace('w=800', 'w=1400');
    (document.getElementById('lb-label') as HTMLElement).textContent = label;
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lb.classList.add('hidden');
    lb.classList.remove('flex');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));

  document.getElementById('lb-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  document.getElementById('lb-prev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    current = (current - 1 + galleryItems.length) % galleryItems.length;
    openLightbox(current);
  });

  document.getElementById('lb-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    current = (current + 1) % galleryItems.length;
    openLightbox(current);
  });

  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') { current = (current - 1 + galleryItems.length) % galleryItems.length; openLightbox(current); }
    if (e.key === 'ArrowRight') { current = (current + 1) % galleryItems.length; openLightbox(current); }
  });
}

// ─── Contact Form ─────────────────────────────────────────────────────────────
const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]') as HTMLButtonElement;
    const originalText = btn.textContent ?? 'Изпрати';
    btn.disabled = true;
    btn.textContent = 'Изпраща...';

    const data = {
      name: (document.getElementById('field-name') as HTMLInputElement).value.trim(),
      phone: (document.getElementById('field-phone') as HTMLInputElement).value.trim(),
      service: (document.getElementById('field-service') as HTMLSelectElement).value,
      message: (document.getElementById('field-message') as HTMLTextAreaElement).value.trim(),
    };

    if (!data.name || !data.phone) {
      btn.disabled = false;
      btn.textContent = originalText;
      showFormError(contactForm, 'Моля въведете вашето име и телефонен номер.');
      return;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error();

      contactForm.innerHTML = `
        <div class="text-center py-12 space-y-4">
          <span class="material-symbols-outlined text-rose" style="font-size:4rem">check_circle</span>
          <h4 class="text-2xl font-serif text-rose">Благодарим ти!</h4>
          <p class="text-ink/60">Получихме твоето съобщение. Ще се свържем с теб до 24 часа.</p>
        </div>
      `;
    } catch {
      btn.disabled = false;
      btn.textContent = originalText;
      showFormError(contactForm, 'Грешка при изпращане. Моля опитай отново.');
    }
  });
}

function showFormError(form: HTMLFormElement, msg: string) {
  let err = form.querySelector<HTMLElement>('.form-error');
  if (!err) {
    err = document.createElement('p');
    err.className = 'form-error text-sm text-red-500 text-center';
    form.querySelector('button[type="submit"]')?.insertAdjacentElement('beforebegin', err);
  }
  err.textContent = msg;
}
