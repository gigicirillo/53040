const params = new URLSearchParams(location.search);
const file = params.get('file') || '';
const title = params.get('title') || 'Menu 53040';
const status = document.querySelector('#status');
const canvas = document.querySelector('#page');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const minus = document.querySelector('#zoom-out');
const plus = document.querySelector('#zoom-in');
const allowed = /^(menu\/[^/\\]+|news\/Festivita\/[^/\\]+)\.pdf$/i.test(file) && !file.includes('..');
document.querySelector('#document-title').textContent = title;
document.title = `${title} · Menu 53040`;
let pdf, pageNumber = 1, zoom = 1, renderTask, renderSequence = 0;
function showError(message) { status.hidden = false; status.textContent = message; }
function updateControls() {
  previous.disabled = !pdf || pageNumber <= 1;
  next.disabled = !pdf || pageNumber >= pdf.numPages;
  minus.disabled = !pdf || zoom <= .75;
  plus.disabled = !pdf || zoom >= 2;
  document.querySelector('#page-count').textContent = pdf ? `${pageNumber} / ${pdf.numPages}` : 'Documento';
  document.querySelector('#zoom-label').textContent = `${Math.round(zoom * 100)}%`;
}
async function renderPage() {
  const sequence = ++renderSequence;
  if (renderTask) { renderTask.cancel(); try { await renderTask.promise; } catch {} }
  try {
    const page = await pdf.getPage(pageNumber);
    if (sequence !== renderSequence) return;
    const nativeViewport = page.getViewport({ scale: 1 });
    const availableWidth = Math.min(document.querySelector('#pdf-stage').clientWidth - 40, 1000);
    const viewport = page.getViewport({ scale: Math.max(100, availableWidth) / nativeViewport.width * zoom });
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    renderTask = page.render({canvasContext:canvas.getContext('2d'),viewport,transform:ratio === 1 ? null : [ratio,0,0,ratio,0,0]});
    await renderTask.promise;
    if (sequence !== renderSequence) return;
    canvas.hidden = false;
    canvas.setAttribute('aria-label', `${title}, pagina ${pageNumber} di ${pdf.numPages}`);
    status.hidden = true;
    updateControls();
  } catch (error) {
    if (error.name !== 'RenderingCancelledException') showError('Anteprima non disponibile. Puoi aprire o scaricare il PDF originale.');
  }
}
if (!allowed) {
  showError('Documento non disponibile. Torna alla sezione menu per scegliere un PDF.');
  updateControls();
} else {
  const source = new URL(file, location.href);
  const download = document.querySelector('#download');
  const original = document.querySelector('#original');
  download.href = original.href = source.href;
  download.hidden = original.hidden = false;
  download.download = file.split('/').pop();
  try {
    const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
    pdf = await pdfjs.getDocument({url:source.href,isEvalSupported:false}).promise;
    updateControls();
    await renderPage();
  } catch {
    showError('Anteprima non disponibile. Puoi aprire o scaricare il PDF originale.');
    updateControls();
  }
}
previous.addEventListener('click', () => { if (pdf && pageNumber > 1) { pageNumber--; renderPage(); } });
next.addEventListener('click', () => { if (pdf && pageNumber < pdf.numPages) { pageNumber++; renderPage(); } });
minus.addEventListener('click', () => { zoom = Math.max(.75, zoom - .25); renderPage(); });
plus.addEventListener('click', () => { zoom = Math.min(2, zoom + .25); renderPage(); });
let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (pdf) renderPage(); }, 150); });
