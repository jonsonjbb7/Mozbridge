// documents/app.js – Lógica segura para documentos genéricos (apresentação/trabalho)
(function(){
  'use strict';

  const form = document.getElementById('docForm');
  const previewDiv = document.getElementById('preview');
  const previewTitle = document.getElementById('previewTitle');
  const previewContent = document.getElementById('previewContent');
  const pdfBtn = document.getElementById('pdfBtn');
  const clearBtn = document.getElementById('clearBtn');

  if (!form || !previewDiv) return;

  const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const STORAGE_KEY = 'documentDraft';

  const saveDraft = () => {
    const data = {
      titulo: form.titulo.value,
      conteudo: form.conteudo.value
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
    const titulo = escapeHtml(form.titulo.value.trim());
    const conteudo = escapeHtml(form.conteudo.value.trim());

    previewTitle.textContent = titulo;
    previewContent.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = conteudo;
    previewContent.appendChild(p);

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
    const titulo = escapeHtml(form.titulo.value.trim());
    const conteudo = escapeHtml(form.conteudo.value.trim());

    doc.setFontSize(18);
    doc.text(titulo, 14, 15);

    let y = 30;
    doc.setFontSize(12);
    const lines = doc.splitTextToSize(conteudo, 170);
    doc.text(lines, 14, y);

    doc.save('documento.pdf');
  };

  const clearForm = () => {
    form.reset();
    previewDiv.style.display = 'none';
    previewTitle.textContent = '';
    previewContent.innerHTML = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    if (form.titulo.value.trim() === '') { alert('Por favor, insira um título.'); valid = false; }
    if (form.conteudo.value.trim() === '') { alert('Por favor, insira o conteúdo.'); valid = false; }
    if (valid) renderPreview();
  });

  pdfBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (previewDiv.style.display !== 'none') generatePDF();
    else alert('Gere a pré-visualização primeiro.');
  });

  clearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearForm();
  });
})();