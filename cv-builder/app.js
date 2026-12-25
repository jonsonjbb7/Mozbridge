// cv-builder/app.js – Lógica segura para o gerador de currículo e carta de apresentação
(function(){
  'use strict';

  // Elementos do DOM
  const form = document.getElementById('cvForm');
  const resumeDiv = document.getElementById('resume');
  const pdfBtn = document.getElementById('pdfBtn');
  const clearBtn = document.getElementById('clearBtn');

  // Verifica se os elementos existem (para usar também na página de carta de apresentação)
  if (!form || !resumeDiv) return;

  // ---- Rascunho automático (localStorage) ----
  const STORAGE_KEY = 'cvBuilderDraft';

  const saveDraft = () => {
    const data = {
      nome: form.nome.value,
      email: form.email.value,
      telefone: form.telefone.value,
      resumo: form.resumo.value,
      experiencia: form.experiencia.value,
      educacao: form.educacao.value
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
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
    } catch (e) { /* ignore */ }
  };

  // Carrega rascunho ao abrir a página
  loadDraft();

  // Salva automaticamente enquanto o usuário digita
  form.addEventListener('input', saveDraft);

  // Expressão simples para e‑mail
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Função para escapar HTML (previne XSS ao inserir texto no DOM)
  const escapeHtml = (unsafe) => {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  // Renderiza o currículo na área de visualização, usando createTextNode para segurança
  const renderResume = () => {
    const nome = escapeHtml(form.nome.value.trim());
    const email = escapeHtml(form.email.value.trim());
    const telefone = escapeHtml(form.telefone.value.trim());
    const resumo = escapeHtml(form.resumo.value.trim());
    const experiencia = escapeHtml(form.experiencia.value.trim());
    const educacao = escapeHtml(form.educacao.value.trim());

    // Limpa conteúdo anterior
    resumeDiv.innerHTML = '';

    const nomeEl = document.createElement('p');
    nomeEl.textContent = `Nome: ${nome}`;
    resumeDiv.appendChild(nomeEl);

    const emailEl = document.createElement('p');
    emailEl.textContent = `E‑mail: ${email}`;
    resumeDiv.appendChild(emailEl);

    const telefoneEl = document.createElement('p');
    telefoneEl.textContent = `Telefone: ${telefone}`;
    resumeDiv.appendChild(telefoneEl);

    const resumoH3 = document.createElement('h3');
    resumoH3.textContent = 'Resumo Profissional';
    resumeDiv.appendChild(resumoH3);
    const resumoP = document.createElement('p');
    resumoP.textContent = resumo;
    resumeDiv.appendChild(resumoP);

    const experienciaH3 = document.createElement('h3');
    experienciaH3.textContent = 'Experiência Profissional';
    resumeDiv.appendChild(experienciaH3);
    const experienciaP = document.createElement('p');
    experienciaP.textContent = experiencia;
    resumeDiv.appendChild(experienciaP);

    const educacaoH3 = document.createElement('h3');
    educacaoH3.textContent = 'Educação';
    resumeDiv.appendChild(educacaoH3);
    const educacaoP = document.createElement('p');
    educacaoP.textContent = educacao;
    resumeDiv.appendChild(educacaoP);

    // Mostra a área de visualização
    resumeDiv.style.display = 'block';
  };

  // Gera um PDF usando a biblioteca jsPDF (carregada via CDN)
  const generatePDF = () => {
    // Carrega jsPDF dinamicamente (apenas uma vez)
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
    // jsPDF já disponível globalmente
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Título
    doc.setFontSize(18);
    doc.text('Currículo', 14, 15);

    // Dados do formulário (já escapados anteriormente, mas vamos escapar de novo para certeza)
    const nome = escapeHtml(form.nome.value.trim());
    const email = escapeHtml(form.email.value.trim());
    const telefone = escapeHtml(form.telefone.value.trim());
    const resumo = escapeHtml(form.resumo.value.trim());
    const experiencia = escapeHtml(form.experiencia.value.trim());
    const educacao = escapeHtml(form.educacao.value.trim());

    let y = 30;
    const addLine = (label, value) => {
      doc.setFontSize(12);
      doc.text(`${label}: ${value}`, 14, y);
      y += 7;
    };

    addLine('Nome', nome);
    addLine('E‑mail', email);
    addLine('Telefone', telefone);

    doc.setFontSize(13);
    doc.text('Resumo Profissional', 14, y);
    y += 6;
    // Quebra de linha múltiplas para o resumo (limitamos largura)
    const lines = doc.splitTextToSize(resumo, 170);
    doc.text(lines, 14, y);
    y += lines.length * 5 + 4;

    doc.setFontSize(13);
    doc.text('Experiência Profissional', 14, y);
    y += 6;
    const expLines = doc.splitTextToSize(experiencia, 170);
    doc.text(expLines, 14, y);
    y += expLines.length * 5 + 4;

    doc.setFontSize(13);
    doc.text('Educação', 14, y);
    y += 6;
    const eduLines = doc.splitTextToSize(educacao, 170);
    doc.text(eduLines, 14, y);

    // Baixa o arquivo
    doc.save('curriculo.pdf');
  };

  // Limpa o formulário e esconde a visualização
  const clearForm = () => {
    form.reset();
    resumeDiv.style.display = 'none';
    resumeDiv.innerHTML = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  };

  // Eventos
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validações simples
    let valid = true;
    if (form.nome.value.trim() === '') { alert('Por favor, insira seu nome.'); valid = false; }
    if (form.email.value.trim() === '') { alert('Por favor, insira seu e‑mail.'); valid = false; }
    else if (!isValidEmail(form.email.value.trim())) { alert('Por favor, insira um e‑mail válido.'); valid = false; }
    if (valid) renderResume();
  });

  pdfBtn.addEventListener('click', (e) => {
    e.preventDefault();
    // Gera PDF apenas se houver dados visíveis
    if (resumeDiv.style.display !== 'none') generatePDF();
    else alert('Gere o currículo primeiro (clique em "Gerar Currículo").');
  });

  clearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearForm();
  });
})();