export function LayerStack() {
  const layers = [
    { label: 'XR görüntüleyici', sub: 'Unity · VR / AR (Meta Quest 3)' },
    { label: 'Klinisyen arayüzü', sub: 'Electron + React' },
    { label: 'Rapor üretim katmanı', sub: 'Deterministik iskelet + sınırlı LLM' },
    { label: 'Bağlam-kilitli Q&A', sub: 'Qwen2.5-7B (llama.cpp)' },
    { label: 'Anatomik lokalizasyon', sub: 'Harvard-Oxford · Couinaud · Lob' },
    { label: 'Segmentasyon', sub: 'nnU-Net (PyTorch)' },
    { label: 'Görüntü I/O', sub: 'NIfTI · DICOM' },
  ];

  return (
    <div className="border hairline" data-reveal="fade">
      {layers.map((l, i) => (
        <div
          key={l.label}
          className="flex items-center justify-between px-4 py-3 border-b hairline last:border-b-0"
          style={{ background: i % 2 === 0 ? 'rgb(var(--surface))' : 'transparent' }}
        >
          <span className="text-[13px] font-medium">{l.label}</span>
          <span className="text-[11px] font-mono text-muted">{l.sub}</span>
        </div>
      ))}
    </div>
  );
}
