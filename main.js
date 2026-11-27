document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú hamburguesa móvil
  const menuBtn = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      const abierto = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(abierto));
    });
  }

  // 2. Botón "Guardar" estilo Pinterest
  const guardados = JSON.parse(localStorage.getItem('rn_guardados') || '[]');
  document.querySelectorAll('.save-btn').forEach((btn) => {
    const id = btn.dataset.id;
    if (guardados.includes(id)) {
      btn.classList.add('saved');
      btn.textContent = 'Guardado';
    }
    btn.addEventListener('click', () => {
      const idx = guardados.indexOf(id);
      if (idx === -1) {
        guardados.push(id);
        btn.classList.add('saved');
        btn.textContent = 'Guardado';
      } else {
        guardados.splice(idx, 1);
        btn.classList.remove('saved');
        btn.textContent = 'Guardar';
      }
      localStorage.setItem('rn_guardados', JSON.stringify(guardados));
    });
  });

  // 3. Filtro por categoría en productos.html
  const filtroBtns = document.querySelectorAll('#filtros-categoria .pill');
  const tarjetasCat = document.querySelectorAll('.pinterest-grid .pin-card[data-categoria]');
  if (filtroBtns.length && tarjetasCat.length) {
    filtroBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filtroBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.cat;
        tarjetasCat.forEach((card) => {
          card.style.display = (cat === 'todas' || card.dataset.categoria === cat) ? '' : 'none';
        });
      });
    });
  }

  // 4. Validación dinámica de formularios
  function validarFormulario(form) {
    let valido = true;
    form.querySelectorAll('[required]').forEach((campo) => {
      campo.style.borderColor = '#e2d7c8';
      const val = campo.value.trim();
      if (!val) {
        campo.style.borderColor = '#9b1c1c';
        valido = false;
      }
      if (campo.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        campo.style.borderColor = '#9b1c1c';
        valido = false;
      }
      if (campo.type === 'tel' && val && !/^[0-9+\s-]{7,20}$/.test(val)) {
        campo.style.borderColor = '#9b1c1c';
        valido = false;
      }
      if (campo.type === 'number' && val && Number(val) <= 0) {
        campo.style.borderColor = '#9b1c1c';
        valido = false;
      }
    });
    return valido;
  }

  function mostrarAlerta(contenedorId, texto, esOk) {
    const el = document.getElementById(contenedorId);
    if (!el) return;
    el.innerHTML = `<div class="alert ${esOk ? 'ok' : 'err'}">${texto}</div>`;
  }

  function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
  }

  // 5. Envío de Pedido Personalizado (contacto.html -> php/guardar_pedido.php)
  const formPedido = document.getElementById('form-pedido');
  if (formPedido) {
    formPedido.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validarFormulario(formPedido)) {
        mostrarAlerta('alerta-pedido', 'Revisa los campos marcados en rojo.', false);
        return;
      }

      const payload = {
        nombre: document.getElementById('pedido-nombre').value.trim(),
        correo: document.getElementById('pedido-correo').value.trim(),
        telefono: document.getElementById('pedido-telefono').value.trim(),
        direccion: document.getElementById('pedido-direccion').value.trim(),
        descripcion: document.getElementById('pedido-descripcion').value.trim()
      };

      try {
        const res = await fetch('php/guardar_pedido.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        mostrarAlerta('alerta-pedido', data.mensaje || 'Respuesta recibida.', Boolean(data.ok));
        if (data.ok) formPedido.reset();
      } catch {
        mostrarAlerta('alerta-pedido', 'No se pudo conectar con XAMPP. Verifica que Apache y MySQL estén activos.', false);
      }
    });
  }

  // 6. Login y Registro (login.html -> php/auth.php)
  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validarFormulario(formLogin)) {
        mostrarAlerta('alerta-auth', 'Completa tu correo y contraseña.', false);
        return;
      }
      try {
        const res = await fetch('php/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'login',
            correo: document.getElementById('login-correo').value.trim(),
            password: document.getElementById('login-password').value
          })
        });
        const data = await res.json();
        mostrarAlerta('alerta-auth', data.mensaje, Boolean(data.ok));
        if (data.ok) formLogin.reset();
      } catch {
        mostrarAlerta('alerta-auth', 'Error al conectar con el servidor.', false);
      }
    });
  }

  const formRegistro = document.getElementById('form-registro');
  if (formRegistro) {
    formRegistro.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validarFormulario(formRegistro)) {
        mostrarAlerta('alerta-auth', 'Revisa los campos de registro.', false);
        return;
      }
      try {
        const res = await fetch('php/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'registro',
            nombre: document.getElementById('registro-nombre').value.trim(),
            correo: document.getElementById('registro-correo').value.trim(),
            password: document.getElementById('registro-password').value
          })
        });
        const data = await res.json();
        mostrarAlerta('alerta-auth', data.mensaje, Boolean(data.ok));
        if (data.ok) formRegistro.reset();
      } catch {
        mostrarAlerta('alerta-auth', 'Error al conectar con el servidor.', false);
      }
    });
  }

  // 7. Chat Grupal (chat.html -> php/chat_api.php)
  const chatFeed = document.getElementById('chat-feed');
  const formChat = document.getElementById('form-chat');
  async function cargarChat() {
    if (!chatFeed) return;
    try {
      const res = await fetch('php/chat_api.php');
      const data = await res.json();
      if (data.ok && Array.isArray(data.mensajes)) {
        chatFeed.innerHTML = data.mensajes.map((m) => `
          <article class="chat-bubble">
            <div class="chat-meta">
              <strong>${escapar(m.autor)}</strong>
              <span>${escapar(m.creado_en)}</span>
            </div>
            <p>${escapar(m.mensaje)}</p>
          </article>
        `).join('');
      }
    } catch {
      chatFeed.innerHTML = '<p class="alert err">No se pudieron cargar los mensajes desde MySQL.</p>';
    }
  }

  if (chatFeed) cargarChat();

  if (formChat) {
    formChat.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validarFormulario(formChat)) {
        mostrarAlerta('alerta-chat', 'Escribe tu nombre y un mensaje.', false);
        return;
      }
      try {
        const res = await fetch('php/chat_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            autor: document.getElementById('chat-autor').value.trim(),
            mensaje: document.getElementById('chat-mensaje').value.trim()
          })
        });
        const data = await res.json();
        mostrarAlerta('alerta-chat', data.mensaje, Boolean(data.ok));
        if (data.ok) {
          document.getElementById('chat-mensaje').value = '';
          cargarChat();
        }
      } catch {
        mostrarAlerta('alerta-chat', 'No se pudo enviar el mensaje.', false);
      }
    });
  }

  // 8. Subastas (subastas.html -> php/subastas_api.php)
  const subastasFeed = document.getElementById('subastas-feed');
  const formSubasta = document.getElementById('form-subasta');
  async function cargarSubastas() {
    if (!subastasFeed) return;
    try {
      const res = await fetch('php/subastas_api.php');
      const data = await res.json();
      if (data.ok && Array.isArray(data.subastas)) {
        subastasFeed.innerHTML = data.subastas.map((s) => `
          <article class="chat-bubble">
            <div class="chat-meta">
              <strong>${escapar(s.artesania)}</strong>
              <span class="pin-price">$${Number(s.oferta).toFixed(2)} MXN</span>
            </div>
            <p>Postor: <strong>${escapar(s.postor)}</strong> · ${escapar(s.creado_en)}</p>
          </article>
        `).join('');
      }
    } catch {
      subastasFeed.innerHTML = '<p class="alert err">No se pudieron cargar las subastas.</p>';
    }
  }

  if (subastasFeed) cargarSubastas();

  if (formSubasta) {
    formSubasta.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validarFormulario(formSubasta)) {
        mostrarAlerta('alerta-subasta', 'Verifica todos los campos de la oferta.', false);
        return;
      }
      try {
        const res = await fetch('php/subastas_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            artesania: document.getElementById('subasta-artesania').value,
            postor: document.getElementById('subasta-postor').value.trim(),
            oferta: Number(document.getElementById('subasta-oferta').value)
          })
        });
        const data = await res.json();
        mostrarAlerta('alerta-subasta', data.mensaje, Boolean(data.ok));
        if (data.ok) {
          document.getElementById('subasta-oferta').value = '';
          cargarSubastas();
        }
      } catch {
        mostrarAlerta('alerta-subasta', 'No se pudo registrar la oferta.', false);
      }
    });
  }

  // 9. Service Worker para modo app móvil
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }
});