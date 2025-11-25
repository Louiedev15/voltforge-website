const hamburger = document.querySelector('.hamburger');
const nav = document.querySelector('.nav');
if (hamburger && nav) {
	hamburger.addEventListener('click', () => {
		const open = nav.classList.toggle('open');
		hamburger.classList.toggle('is-active', open);
		hamburger.setAttribute('aria-expanded', String(open));
		hamburger.setAttribute('aria-label', open ? 'Close Menu' : 'Open Menu');
	});
	nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
		nav.classList.remove('open');
		hamburger.classList.remove('is-active');
		hamburger.setAttribute('aria-expanded', 'false');
		hamburger.setAttribute('aria-label', 'Open Menu');
	}));
}

const header = document.querySelector('.site-header');
let lastY = 0;
const onScroll = () => {
	const y = window.scrollY || window.pageYOffset;
	if (!header) return;
	header.style.boxShadow = y > 8 ? '0 6px 18px rgba(0,0,0,.06)' : '0 2px 10px rgba(0,0,0,.04)';
	lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });

const observer = new IntersectionObserver((entries) => {
	for (const entry of entries) {
		if (entry.isIntersecting) {
			entry.target.classList.add('in-view');
			observer.unobserve(entry.target);
		}
	}
}, { threshold: 0.2 });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

const processSection = document.getElementById('process');
const timelineItems = processSection ? processSection.querySelectorAll('.timeline-item') : null;

if (processSection && timelineItems && timelineItems.length) {
	const timelineObserver = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting) {
				entry.target.classList.add('is-visible');
				timelineObserver.unobserve(entry.target);
			}
		}
	}, { root: null, threshold: 0.35 });

	timelineItems.forEach((item) => timelineObserver.observe(item));

	const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
	const updateTimelineProgress = () => {
		const rect = processSection.getBoundingClientRect();
		const viewportH = window.innerHeight || document.documentElement.clientHeight;
		const anchorY = viewportH * 0.15;
		const total = rect.height;
		const progressed = (anchorY - rect.top);
		const ratio = clamp(progressed / total, 0, 1);
		processSection.style.setProperty('--line-progress', `${Math.round(ratio * 100)}%`);
	};

	const _origOnScroll = onScroll;
	const composedScroll = () => {
		_origOnScroll();
		updateTimelineProgress();
	};
	window.removeEventListener('scroll', onScroll);
	window.addEventListener('scroll', composedScroll, { passive: true });
	updateTimelineProgress();
	window.addEventListener('resize', updateTimelineProgress);
}

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
const WEBHOOK_URL = 'https://webhook.site/3dd99992-4e85-4a15-ac6d-2e3a4c46a848';
const FORCE_JSON_ONLY = true;

const leadForm = document.getElementById('lead-form');
if (leadForm) {
  const emailInput = leadForm.querySelector('input[name="email"]');

  leadForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 

    const submitBtn = leadForm.querySelector('[data-submit]');
    const statusEl = leadForm.querySelector('.form-status');
    const formData = new FormData(leadForm);

    if ((formData.get('company') || '').toString().trim() !== '') {
      return;
    }
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const phone = (formData.get('phone') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    if (emailInput) {
      emailInput.removeAttribute('aria-invalid');
    }

    if (!name || !email || !phone || !message) {
      if (statusEl) {
        statusEl.textContent = 'Please fill out all required fields.';
        statusEl.classList.remove('success');
        statusEl.classList.add('error'); 
      }
      return;
    }

    if (!email.includes('@')) {
      if (statusEl) {
        statusEl.textContent = 'Please enter a valid email address.';
        statusEl.classList.remove('success');
        statusEl.classList.add('error');
      }
      if (emailInput) {
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.focus();
      }
      return;
    }


    const payload = {
      name,
      email,
      phone,
      message,
      source: 'VoltForge Contact Form', 
      page: window.location.href,         
      timestamp: new Date().toISOString() 
    };

    try {
    
      if (submitBtn) {
        submitBtn.disabled = true;           
        submitBtn.textContent = 'Sending...';
      }
      if (statusEl) {
        statusEl.textContent = '';
        statusEl.classList.remove('success', 'error'); 
      }

      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(payload),
        mode: 'cors' 
      });

      if (!res.ok) throw new Error('Network response was not ok');

      if (statusEl) {
        statusEl.textContent = 'Thanks! Your message has been sent.';
        statusEl.classList.remove('error');
        statusEl.classList.add('success'); 
      }
      leadForm.reset(); 
      
      showSuccessModal();
    } catch (err) {

      if (FORCE_JSON_ONLY) throw err;
      try {
        const encoded = new URLSearchParams({
          name,
          email,
          phone,
          message,
          source: payload.source,
          page: payload.page,
          timestamp: payload.timestamp
        });
        await fetch(WEBHOOK_URL, {
          method: 'POST',
          body: encoded,
          mode: 'no-cors' 
        });
        if (statusEl) {
          statusEl.textContent = 'Thanks! Your message has been sent.';
          statusEl.classList.remove('error');
          statusEl.classList.add('success');
        }
        leadForm.reset();
        showSuccessModal();
      } catch (fallbackErr) {

        if (statusEl) {
          statusEl.textContent = 'Sorry, something went wrong. Please try again.';
          statusEl.classList.remove('success');
          statusEl.classList.add('error'); 
        }
      }
    } finally {

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}


const successModal = document.getElementById('success-modal');
const modalOverlay = successModal?.querySelector('.modal-overlay');
const modalClose = successModal?.querySelector('.modal-close');
const modalBtn = successModal?.querySelector('.modal-btn');


function showSuccessModal() {
  if (successModal) {
    successModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; 
  }
}


function hideSuccessModal() {
  if (successModal) {
    successModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; 
  }
}


if (modalClose) {
  modalClose.addEventListener('click', hideSuccessModal);
}


if (modalBtn) {
  modalBtn.addEventListener('click', hideSuccessModal);
}


if (modalOverlay) {
  modalOverlay.addEventListener('click', hideSuccessModal);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && successModal?.getAttribute('aria-hidden') === 'false') {
    hideSuccessModal();
  }
});
