import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { FakeQr, useDialogFocus } from './pieces.jsx';

// Ventana de QR a pantalla completa. La usan dos cosas distintas:
// - el QR personal del carné (identifica al socio; no da puntos),
// - el QR de un evento, que la Junta enseña en la puerta para que los socios lo escaneen.
// Mientras está abierta, la pantalla no se apaga (Wake Lock) para que se pueda leer.
export function QrModal({ title, seed, big, name, hint = 'Sube el brillo para que se lea a la primera', label, footer, onClose, morph = false }) {
  const close = useRef(null);
  const box = useRef(null);
  useDialogFocus(box);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    let lock = null, alive = true;
    navigator.wakeLock?.request('screen').then((l) => { if (alive) lock = l; else l.release().catch(() => {}); }).catch(() => {});
    return () => { alive = false; removeEventListener('keydown', onKey); lock?.release().catch(() => {}); };
  }, [onClose]);
  return (
    <div className="qr-modal" role="dialog" aria-modal="true" aria-labelledby="qr-t" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="qr-card" ref={box}>
        <button ref={close} className="qr-close press" onClick={onClose} aria-label="Cerrar"><Icon name="x" size={22} /></button>
        <p id="qr-t" className="t-mono">{title}</p>
        <div className="qr-huge" style={morph ? { viewTransitionName: 'my-qr' } : undefined}><FakeQr seed={seed} label={label} /></div>
        {big && <p className="qr-num num">{big}</p>}
        {name && <p className="qr-name">{name}</p>}
        {hint && <p className="qr-hint"><Icon name="sun-dim" size={16} /> {hint}</p>}
        {footer}
      </div>
    </div>
  );
}

// Escáner del socio: abre la cámara y lee el QR del evento. En la app real usa la cámara
// (getUserMedia + BarcodeDetector) y el QR lleva el `checkin_token` del evento; en la demo
// no hay cámara, así que un botón simula la lectura.
export function ScanModal({ event, onScan, onClose }) {
  const close = useRef(null);
  const box = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle → scanning → ok
  useDialogFocus(box);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);
  const simulate = async () => {
    if (phase !== 'idle') return;
    setPhase('scanning');
    try {
      await Promise.all([onScan(), new Promise((ok) => setTimeout(ok, 900))]);
      setPhase('ok');
      navigator.vibrate?.(20);
    } catch { setPhase('idle'); }
  };
  return (
    <div className="qr-modal" role="dialog" aria-modal="true" aria-labelledby="scan-t" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="qr-card scan-card" ref={box}>
        <button ref={close} className="qr-close press" onClick={onClose} aria-label="Cerrar"><Icon name="x" size={22} /></button>
        <p id="scan-t" className="t-mono">Escanear QR · {event.title}</p>
        <div className={`scan-view is-${phase}`}>
          <span className="scan-corners" aria-hidden="true" />
          <span className="qr-beam" aria-hidden="true" />
          {phase === 'ok' ? <span className="qr-ok" aria-hidden="true"><Icon name="check" size={56} stroke={3} /></span>
            : <span className="scan-help"><Icon name="camera" size={22} /> Apunta al QR que enseña la Junta en la puerta</span>}
        </div>
        <p className="sr-only" aria-live="polite">{phase === 'ok' ? 'QR leído' : phase === 'scanning' ? 'Leyendo el QR' : ''}</p>
        <button className="pill press qr-sim" onClick={simulate} disabled={phase !== 'idle'}>
          <span className="t-mono">Demo</span> {phase === 'idle' ? 'Simular que lees el QR' : phase === 'scanning' ? 'Leyendo…' : '¡Leído!'}
        </button>
      </div>
    </div>
  );
}
