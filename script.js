'use strict';

const views = [...document.querySelectorAll('[data-view]')];
const routes = new Map(views.map(view => [view.id, view]));
const navLinks = document.querySelectorAll('[data-nav]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const main = document.getElementById('conteudo');
const sheet = document.getElementById('component-sheet');
const sheetTitle = document.getElementById('sheet-title');
const sheetContent = document.getElementById('sheet-content');
let activePart;

const themeSwitch = document.getElementById('theme-switch');
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeKey = 'robotica-em-circuito-theme';

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeSwitch.setAttribute('aria-checked', String(dark));
  themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--header-bg').trim();
}

try {
  applyTheme(localStorage.getItem(themeKey) === 'dark');
} catch {
  applyTheme(false);
}

themeSwitch.hidden = false;
themeSwitch.addEventListener('click', () => {
  const dark = themeSwitch.getAttribute('aria-checked') === 'false';
  applyTheme(dark);
  try {
    localStorage.setItem(themeKey, dark ? 'dark' : 'light');
  } catch {
    // O tema ainda pode ser alterado quando o armazenamento está indisponível.
  }
});

function showView(moveFocus = false) {
  const route = location.hash.slice(1);
  const activeView = routes.get(route) || routes.get('inicio');
  for (const view of views) view.hidden = view !== activeView;
  for (const link of navLinks) {
    if (link.dataset.nav === activeView.dataset.view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (moveFocus) {
    const heading = document.getElementById(activeView.getAttribute('aria-labelledby'));
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

if (typeof sheet.showModal === 'function') {
  document.querySelectorAll('.part > summary').forEach(summary => {
    summary.addEventListener('click', event => {
      event.preventDefault();
      activePart = summary.parentElement;
      sheetTitle.textContent = summary.querySelector('strong').textContent;
      sheetContent.append(activePart.querySelector('.part-content'));
      sheet.showModal();
    });
  });

  sheet.addEventListener('close', () => {
    activePart.append(sheetContent.firstElementChild);
    activePart = null;
  });

  sheet.addEventListener('click', event => {
    if (event.target === sheet || event.target.closest('a[href^="#"]')) sheet.close();
  });
}

document.querySelectorAll('[data-copy]').forEach(button => {
  let resetLabel;
  button.addEventListener('click', async () => {
    const code = document.getElementById(button.dataset.copy);

    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Código copiado';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Código selecionado. Use Copiar.';
    }
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => { button.textContent = 'Copiar código'; }, 2500);
  });
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
document.documentElement.classList.add('js-ready');
showView();
window.addEventListener('hashchange', () => showView(true));

// Simulador PWM
const potSlider = document.getElementById('pot-slider');
const presetBtns = document.querySelectorAll('.preset-btn');
const simAdcBadge = document.getElementById('sim-adc-badge');
const simAdcVal = document.getElementById('sim-adc-val');
const simPwmVal = document.getElementById('sim-pwm-val');
const simVoltVal = document.getElementById('sim-volt-val');
const simDutyVal = document.getElementById('sim-duty-val');

const codeV = document.getElementById('code-v');
const codeV2 = document.getElementById('code-v2');
const codePwm = document.getElementById('code-pwm');
const codePwm2 = document.getElementById('code-pwm2');

const pwmWavePath = document.getElementById('pwm-wave-path');
const waveCaption = document.getElementById('wave-caption');
const ledGlowAura = document.getElementById('led-glow-aura');
const virtualLedBulb = document.getElementById('virtual-led-bulb');
const ledStatusText = document.getElementById('led-status-text');
const propellerRotor = document.getElementById('propeller-rotor');
const motorStatusText = document.getElementById('motor-status-text');

let currentDutyRatio = 0.5;
let rotorAngle = 0;

function arduinoMap(x, inMin, inMax, outMin, outMax) {
  return Math.trunc(((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin);
}

function updateWaveSVG(dutyRatio) {
  if (!pwmWavePath) return;
  // Desenha 2 períodos de onda entre x=25 e x=245 (110px cada período)
  const period = 110;
  const yHigh = 20;
  const yLow = 75;

  if (dutyRatio <= 0.005) {
    pwmWavePath.setAttribute('d', `M 25 ${yLow} L 245 ${yLow}`);
    return;
  }
  if (dutyRatio >= 0.995) {
    pwmWavePath.setAttribute('d', `M 25 ${yHigh} L 245 ${yHigh}`);
    return;
  }

  const highWidth = Math.round(period * dutyRatio);
  const x1End = 25 + highWidth;
  const x2Start = 25 + period;
  const x2End = x2Start + highWidth;
  const xEnd = 25 + period * 2;

  const d = `M 25 ${yLow} L 25 ${yHigh} L ${x1End} ${yHigh} L ${x1End} ${yLow} L ${x2Start} ${yLow} L ${x2Start} ${yHigh} L ${x2End} ${yHigh} L ${x2End} ${yLow} L ${xEnd} ${yLow}`;
  pwmWavePath.setAttribute('d', d);
}

function updateSimulator(adcRaw) {
  const adc = Math.max(0, Math.min(1023, parseInt(adcRaw, 10) || 0));
  const pwm = arduinoMap(adc, 0, 1023, 0, 255);
  const dutyRatio = pwm / 255;
  const dutyPercent = Math.round(dutyRatio * 100);
  const voltage = (dutyRatio * 5.0).toFixed(2);

  currentDutyRatio = dutyRatio;

  if (simAdcBadge) simAdcBadge.textContent = `${adc} / 1023`;
  if (simAdcVal) simAdcVal.textContent = adc;
  if (simPwmVal) simPwmVal.textContent = pwm;
  if (simVoltVal) simVoltVal.textContent = `${voltage} V`;
  if (simDutyVal) simDutyVal.textContent = `${dutyPercent}%`;

  if (codeV) codeV.textContent = adc;
  if (codeV2) codeV2.textContent = adc;
  if (codePwm) codePwm.textContent = pwm;
  if (codePwm2) codePwm2.textContent = pwm;

  // Atualiza onda PWM
  updateWaveSVG(dutyRatio);
  if (waveCaption) {
    waveCaption.textContent = `${dutyPercent}% em 5V (HIGH) / ${100 - dutyPercent}% em 0V (LOW)`;
  }

  // Atualiza LED Virtual
  if (ledGlowAura && virtualLedBulb) {
    ledGlowAura.style.opacity = dutyRatio.toFixed(2);
    ledGlowAura.style.transform = `scale(${0.65 + dutyRatio * 0.75})`;
    const brightness = 38 + Math.round(dutyRatio * 62);
    virtualLedBulb.style.filter = `brightness(${brightness}%)`;
  }
  if (ledStatusText) {
    if (pwm === 0) ledStatusText.textContent = 'LED Apagado (PWM 0)';
    else if (pwm < 85) ledStatusText.textContent = `Brilho Baixo (PWM ${pwm})`;
    else if (pwm < 180) ledStatusText.textContent = `Brilho Médio (PWM ${pwm})`;
    else if (pwm < 255) ledStatusText.textContent = `Brilho Alto (PWM ${pwm})`;
    else ledStatusText.textContent = 'Brilho Máximo 100% (PWM 255)';
  }

  // Atualiza texto do Motor DC
  if (motorStatusText) {
    if (pwm === 0) motorStatusText.textContent = 'Motor Parado (0 RPM)';
    else if (pwm < 55) motorStatusText.textContent = `Zona de Inércia / Baixo Torque (${dutyPercent}%)`;
    else motorStatusText.textContent = `Velocidade: ${dutyPercent}% (~${Math.round(dutyRatio * 4500)} RPM)`;
  }
}

// Loop de animação contínua para a hélice do Motor DC
function animateMotorPropeller() {
  if (propellerRotor && !potSlider.closest("[data-view]").hidden && !reducedMotion.matches && currentDutyRatio > 0.01) {
    // Velocidade angular proporcional ao Duty Cycle
    rotorAngle = (rotorAngle + currentDutyRatio * 14) % 360;
    propellerRotor.style.transform = `rotate(${rotorAngle}deg)`;
  }
  requestAnimationFrame(animateMotorPropeller);
}

if (potSlider) {
  potSlider.addEventListener('input', (e) => {
    updateSimulator(e.target.value);
  });
  updateSimulator(potSlider.value);
  requestAnimationFrame(animateMotorPropeller);
}

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.getAttribute('data-adc');
    if (potSlider) {
      potSlider.value = val;
      updateSimulator(val);
    }
  });
});
