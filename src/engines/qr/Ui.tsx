import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import jsQR from 'jsqr';
import type { EngineProps } from '../types';
import { CopyButton, ErrorNote, btn, btnPrimary, input } from '../../components/ui';
import FilePicker from '../image/FilePicker';
import { BARCODES, FIELDS, Incomplete, build, classify, type Kind, type Vals } from './payload';

const lbl = 'grid gap-1 text-sm';
const cap = 'font-medium text-zinc-600 dark:text-zinc-400';

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Fields({ kind, v, set }: { kind: Kind; v: Vals; set: (k: string, x: string) => void }) {
  return (
    <div class="grid gap-3 sm:grid-cols-2">
      {FIELDS[kind].map((f) => (
        <label key={f.key} class={`${lbl} ${f.type === 'textarea' ? 'sm:col-span-2' : ''} ${f.type === 'checkbox' ? 'flex items-center gap-2' : ''}`}>
          {f.type === 'checkbox'
            ? <><input type="checkbox" checked={!!v[f.key]} onChange={(e) => set(f.key, (e.target as HTMLInputElement).checked ? '1' : '')} /><span class={cap}>{f.label}</span></>
            : <span class={cap}>{f.label}{f.optional && <span class="font-normal text-zinc-400"> (optional)</span>}</span>}
          {f.type === 'textarea' ? <textarea class={`${input} min-h-24`} placeholder={f.placeholder} value={v[f.key] ?? ''} onInput={(e) => set(f.key, (e.target as HTMLTextAreaElement).value)} />
            : f.type === 'select' ? <select class={input} value={v[f.key]} onChange={(e) => set(f.key, (e.target as HTMLSelectElement).value)}>{f.options!.map(([o, l]) => <option value={o}>{l}</option>)}</select>
            : f.type === 'checkbox' ? null
            : f.type === 'datetime-local' ? <input class={input} type="datetime-local" value={v[f.key] ?? ''} onInput={(e) => set(f.key, (e.target as HTMLInputElement).value)} />
            : <input class={input} type="text" placeholder={f.placeholder} value={v[f.key] ?? ''} onInput={(e) => set(f.key, (e.target as HTMLInputElement).value)} />}
        </label>
      ))}
    </div>
  );
}

function QrMaker({ kind, prefix, sample }: { kind: Kind; prefix: string; sample: Vals }) {
  const [v, setV] = useState<Vals>(() => ({ ...Object.fromEntries(FIELDS[kind].map((f) => [f.key, f.def ?? ''])), ...sample }));
  const [ecl, setEcl] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [size, setSize] = useState(320);
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const cv = useRef<HTMLCanvasElement>(null);
  const { text, err } = useMemo(() => {
    try { return { text: build(kind, v, prefix), err: '' }; }
    catch (e) { return { text: '', err: e instanceof Incomplete ? '' : (e as Error).message }; }
  }, [v, kind, prefix]);
  const opts = { errorCorrectionLevel: ecl, margin: 2, width: size, color: { dark: fg, light: bg } };
  const [qrErr, setQrErr] = useState('');
  useEffect(() => {
    if (!text || !cv.current) return;
    QRCode.toCanvas(cv.current, text, opts).then(() => setQrErr(''), (e: Error) => setQrErr(/too big|amount of data/i.test(e.message) ? 'Too much data for one QR code. Shorten the content or choose a lower error correction level.' : e.message));
  }, [text, ecl, size, fg, bg]);
  const png = () => cv.current!.toBlob((b) => b && saveBlob(b, 'qr-code.png'));
  const svg = async () => saveBlob(new Blob([await QRCode.toString(text, { ...opts, type: 'svg' })], { type: 'image/svg+xml' }), 'qr-code.svg');
  return (
    <div class="grid gap-5 md:grid-cols-[1fr_auto]">
      <div class="grid content-start gap-4">
        <Fields kind={kind} v={v} set={(k, x) => setV({ ...v, [k]: x })} />
        <details class="text-sm">
          <summary class="cursor-pointer font-medium">Design options</summary>
          <div class="mt-3 flex flex-wrap items-end gap-4">
            <label class={lbl}><span class={cap}>Colour</span><input type="color" value={fg} onInput={(e) => setFg((e.target as HTMLInputElement).value)} /></label>
            <label class={lbl}><span class={cap}>Background</span><input type="color" value={bg} onInput={(e) => setBg((e.target as HTMLInputElement).value)} /></label>
            <label class={lbl}><span class={cap}>Size: {size}px</span><input type="range" min={128} max={1024} step={32} value={size} onInput={(e) => setSize(+(e.target as HTMLInputElement).value)} /></label>
            <label class={lbl}><span class={cap}>Error correction</span>
              <select class={input} value={ecl} onChange={(e) => setEcl((e.target as HTMLSelectElement).value as 'M')}>
                <option value="L">Low (7%)</option><option value="M">Medium (15%)</option><option value="Q">Quartile (25%)</option><option value="H">High (30%)</option>
              </select></label>
          </div>
        </details>
        {text && <details class="text-sm"><summary class="cursor-pointer font-medium">Encoded content</summary><pre class="mt-2 whitespace-pre-wrap break-all rounded bg-zinc-100 dark:bg-zinc-800 p-2 text-xs">{text}</pre></details>}
      </div>
      <div class="grid content-start justify-items-center gap-3">
        {err && <ErrorNote>{err}</ErrorNote>}
        {qrErr && <ErrorNote>{qrErr}</ErrorNote>}
        <canvas ref={cv} class={`max-w-full rounded-lg border border-zinc-200 dark:border-zinc-800 ${text && !qrErr ? '' : 'hidden'}`} style={{ width: Math.min(size, 320) }} />
        {!text && !err && <p class="w-64 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500">Fill in the form to make your QR code.</p>}
        {text && !qrErr && <div class="flex gap-2"><button type="button" class={btnPrimary} onClick={png}>Download PNG</button><button type="button" class={btn} onClick={svg}>SVG</button></div>}
        {fg.toLowerCase() === bg.toLowerCase() && <ErrorNote>The colour and background are the same, so the code cannot be scanned.</ErrorNote>}
      </div>
    </div>
  );
}

function BarcodeMaker({ format }: { format: string }) {
  const [fmt, setFmt] = useState(format);
  const [val, setVal] = useState(BARCODES[format]?.example ?? 'KIWI-12345');
  const [showText, setShowText] = useState(true);
  const [height, setHeight] = useState(100);
  const [ok, setOk] = useState(true);
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!svg.current) return;
    let valid = true;
    try { JsBarcode(svg.current, val, { format: fmt, displayValue: showText, height, margin: 10, valid: (x: boolean) => { valid = x; } }); }
    catch { valid = false; }
    setOk(valid && !!val);
  }, [fmt, val, showText, height]);
  const svgText = () => new XMLSerializer().serializeToString(svg.current!);
  const png = () => {
    const img = new Image();
    const width = svg.current!.width.baseVal.value || 400, h = svg.current!.height.baseVal.value || 150;
    img.onload = () => {
      const k = 3, c = Object.assign(document.createElement('canvas'), { width: width * k, height: h * k });
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => b && saveBlob(b, `barcode-${fmt.toLowerCase()}.png`));
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText())}`;
  };
  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap items-end gap-4">
        <label class={lbl}><span class={cap}>Barcode type</span>
          <select class={input} value={fmt} onChange={(e) => { const f = (e.target as HTMLSelectElement).value; setFmt(f); setVal(BARCODES[f].example); }}>
            {Object.entries(BARCODES).map(([k, b]) => <option value={k}>{b.label}</option>)}
          </select></label>
        <label class={lbl}><span class={cap}>Value</span><input class={`${input} w-64 font-mono`} value={val} onInput={(e) => setVal((e.target as HTMLInputElement).value)} /></label>
        <label class={lbl}><span class={cap}>Height: {height}px</span><input type="range" min={40} max={200} value={height} onInput={(e) => setHeight(+(e.target as HTMLInputElement).value)} /></label>
        <label class="flex items-center gap-2 text-sm"><input type="checkbox" checked={showText} onChange={(e) => setShowText((e.target as HTMLInputElement).checked)} />Show text</label>
      </div>
      <p class="text-xs text-zinc-500">{BARCODES[fmt].label}: {BARCODES[fmt].rule}</p>
      {!ok && <ErrorNote>This value is not valid for {BARCODES[fmt].label}. {BARCODES[fmt].rule}</ErrorNote>}
      <div class={`overflow-x-auto rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 ${ok ? '' : 'hidden'}`}><svg ref={svg} /></div>
      {ok && <div class="flex gap-2">
        <button type="button" class={btnPrimary} onClick={png}>Download PNG</button>
        <button type="button" class={btn} onClick={() => saveBlob(new Blob([svgText()], { type: 'image/svg+xml' }), `barcode-${fmt.toLowerCase()}.svg`)}>SVG</button>
      </div>}
    </div>
  );
}

function Result({ text }: { text: string }) {
  const link = /^https?:\/\//i.test(text);
  return (
    <section class="grid gap-2 rounded-xl border border-kiwi-500 bg-kiwi-50 dark:bg-kiwi-900/40 p-4" aria-live="polite">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">Found: {classify(text)}</p>
      <pre class="whitespace-pre-wrap break-all font-mono text-sm">{text}</pre>
      <div class="flex gap-2"><CopyButton text={text} />{link && <a class={btn} href={text} target="_blank" rel="noopener noreferrer nofollow">Open link ↗</a>}</div>
      {link && <p class="text-xs text-zinc-500">Check the address before opening. QR codes can point to fake sites.</p>}
    </section>
  );
}

function Scanner() {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [cam, setCam] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const read = (src: CanvasImageSource, w: number, h: number) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(src, 0, 0, w, h);
    return jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' })?.data ?? null;
  };
  const file = (f: File) => {
    setErr(''); setText('');
    const u = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(u);
      // Try full size first, then smaller copies: jsQR is sensitive to very large or very small codes.
      for (const max of [Infinity, 1200, 600]) {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const r = read(img, Math.round(img.width * k), Math.round(img.height * k));
        if (r !== null) { setText(r); return; }
      }
      setErr('No QR code found. Try a sharper, well-lit image where the code fills more of the picture.');
    };
    img.onerror = () => setErr('This file could not be opened as an image.');
    img.src = u;
  };
  useEffect(() => {
    if (!cam) return;
    let stream: MediaStream | null = null, raf = 0, alive = true;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then((s) => {
      if (!alive) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      const v = video.current!;
      v.srcObject = s; v.play();
      const tick = () => {
        if (v.readyState >= 2 && v.videoWidth) {
          const k = Math.min(1, 640 / v.videoWidth);
          const r = read(v, Math.round(v.videoWidth * k), Math.round(v.videoHeight * k));
          if (r !== null) { setText(r); setCam(false); return; }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, () => { setErr('Camera access was blocked or no camera was found. You can upload a photo instead.'); setCam(false); });
    return () => { alive = false; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, [cam]);
  return (
    <div class="grid gap-4">
      <FilePicker accept="image/*" onFiles={(f) => file(f[0])} label="Drop a QR code image here or click to choose" />
      <button type="button" class={`${btn} w-fit`} onClick={() => { setErr(''); setText(''); setCam(!cam); }}>{cam ? 'Stop camera' : '📷 Scan with camera'}</button>
      {cam && <video ref={video} class="max-h-80 w-full max-w-md rounded-lg bg-black" muted playsInline />}
      {err && <ErrorNote>{err}</ErrorNote>}
      {text && <Result text={text} />}
    </div>
  );
}

export default function QrTool({ params }: EngineProps) {
  const mode = String(params.mode ?? 'qr');
  if (mode === 'scan') return <Scanner />;
  if (mode === 'barcode') return <BarcodeMaker format={String(params.format ?? 'CODE128')} />;
  return <QrMaker kind={(params.kind as Kind) ?? 'url'} prefix={String(params.prefix ?? '')} sample={(params.sample as Vals) ?? {}} />;
}
