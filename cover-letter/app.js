// cover-letter/app.js – Lógica segura para carta de apresentação
(function(){
  'use strict';

  const form = document.getElementById('coverForm');
  const previewDiv = document.getElementById('preview');
  const pdfBtn = document.getElementById('pdfBtn');
  const clearBtn = document.getElementById('clearBtn');

  if (!form || !previewDiv) return;

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const STORAGE_KEY = 'coverLetterDraft';

  const saveDraft = () => {
    const data = {
      nome: form.nome.value,
      email: form.email.value,
      telefone: form.telefone.value,
      destinatario: form.destinatario.value,
      empresa: form.empresa.value,
      vaga: form.vaga.value,
      corpo: form.corpo.value
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  };

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(form, key)) {
          form[key].value = data[key];
        }
      }
    } catch (e) {}
  };

  loadDraft();
  form.addEventListener('input', saveDraft);

  const renderPreview = () => {
    const nome = escapeHtml(form.nome.value.trim());
    const email = escapeHtml(form.email.value.trim());
    const telefone = escapeHtml(form.telefone.value.trim());
    const destinatario = escapeHtml(form.destinatario.value.trim());
    const empresa = escapeHtml(form.empresa.value.trim());
    const vaga = escapeHtml(form.vaga.value.trim());
    const corpo = escapeHtml(form.corpo.value.trim());

    previewDiv.innerHTML = '';

    const h2 = document.createElement('h2');
    h2.textContent = 'Carta de Apresentação';
    previewDiv.appendChild(h2);

    const p1 = document.createElement('p');
    p1.textContent = `${new Date().toLocaleDateString('pt-PT')}`;
    previewDiv.appendChild(p1);

    const p2 = document.createElement('p');
    p2.textContent = destinatario ? destinatario : 'A quem possa interessar';
    previewDiv.appendChild(p2);

    const p3 = document.createElement('p');
    p3.textContent = empresa;
    previewDiv.appendChild(p3);

    const p4 = document.createElement('p');
    p4.textContent = `Assunto: Candidatura à vaga de ${vaga}`;
    previewDiv.appendChild(p4);

    const p5 = document.createElement('p');
    p5.textContent = `Exmo.(a) Senhor(a) ${destinatario},`;
    previewDiv.appendChild(p5);

    const p6 = document.createElement('p');
    p6.textContent = corpo;
    previewDiv.appendChild(p6);

    const p7 = document.createElement('p');
    p7.textContent = 'Com os melhores cumprimentos,';
    previewDiv.appendChild(p7);

    const p8 = document.createElement('p');
    p8.textContent = nome;
    previewDiv.appendChild(p8);

    const p9 = document.createElement('p');
    p9.textContent = `${email} | ${telefone}`;
    previewDiv.appendChild(p9);

    previewDiv.style.display = 'block';
  };

  const generatePDF = () => {
    if (window.jsPDF) {
      generatePDFWithLib();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.integrity = 'sha512-80lI3r7qEhD3bJwR1U+2PCW1lBrC/tD0lr0QH/t3eWbA8WoB6GV8TFXJtyNgHNN6GGuGYbJo4nhxA2yF3Q==';
      script.crossOrigin = 'anonymous';
      script.onload = generatePDFWithLib;
      document.head.appendChild(script);
    }
  };

  const generatePDFWithLib = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const nome = escapeHtml(form.nome.value.trim());
    const email = escapeHtml(form.email.value.trim());
    const telefone = escapeHtml(form.telefone.value.trim());
    const destinatario = escapeHtml(form.destinatario.value.trim());
    const empresa = escapeHtml(form.empresa.value.trim());
    const vaga = escapeHtml(form.vaga.value.trim());
    const corpo = escapeHtml(form.corpo.value.trim());

    let y = 15;
    doc.setFontSize(16);
    doc.text('Carta de Apresentação', 14, y);
    y += 10;

    doc.setFontSize(11);
    const addText = (text, x = 14, maxWidth = 170) => {
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y);
      y += lines.length * 5 + 4;
    };

    addText(new Date().toLocaleDateString('pt-PT'));
    addText(destinatario || 'A quem possa interessar');
    addText(empresa);
    addText(`Assunto: Candidatura à vaga de ${vaga}`);
    addText(`Exmo.(a) Senhor(a) ${destinatario},`);
    addText(corpo);
    addText('Com os melhores cumprimentos,');
    addText(nome);
    addText(`${email} | ${telefone}`);

    doc.save('carta_apresentacao.pdf');
  };

  const clearForm = () => {
    form.reset();
    previewDiv.style.display = 'none';
    previewDiv.innerHTML = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    if (form.nome.value.trim() === '') { alert('Por favor, insira seu nome.'); valid = false; }
    if (form.email.value.trim() === '') { alert('Por favor, insira seu e‑mail.'); valid = false; }
    else if (!isValidEmail(form.email.value.trim())) { alert('Por favor, insira um e‑mail válido.'); valid = false; }
    if (form.empresa.value.trim() === '') { alert('Por favor, insira a empresa.'); valid = false; }
    if (form.vaga.value.trim() === '') { alert('Por favor, insira a vaga.'); valid = false; }
    if (form.corpo.value.trim() === '') { alert('Por favor, escreva o corpo da carta.'); valid = false; }
    if (valid) renderPreview();
  });

  pdfBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (previewDiv.style.display !== 'none') generatePDF();
    else alert('Gere a carta primeiro (clique em "Gerar Carta").');
  });

  clearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearForm();
  });
})();