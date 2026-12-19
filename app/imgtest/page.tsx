'use client';

// ─────────────────────────────────────────────────────────────
// GÖRSEL TEŞHİS SAYFASI (/imgtest)
// Amaç: gerçek cihazda hangi resim tipinin yüklenip yüklenmediğini
// hem ekranda hem veritabanına (input_logs) raporlamak.
// Kısa kodlar: IT:<testId>=<durum>  durum: ok | e(hata) | t(zaman aşımı)
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';

type Id = 'L1' | 'B1' | 'P1' | 'P2' | 'P3' | 'R1';
type St = 'bekle' | 'ok' | 'e' | 't';

const PRODUCT_A = '/img/csfour/mnresize/600/600/productimage/30486372/30486372_0_MC/8866381856818_1744015640230.jpg';
const PRODUCT_B = '/img/csfour/mnresize/600/600/productimage/30117262/30117262_0_MC/8797080453170_1586620833109.jpg';
const BANNER_PNG = '/img/csfour/bannerimage/UrunBilgi2023_0_MC/8851736068146.png';
const LOGO_SVG   = '/img/csfour/staticimage/carrefoursacom-logo.svg';
const REMOTE_JPG = 'https://images.csfour.com/mnresize/600/600/productimage/30303831/30303831_0_MC/8866382741554_1744030601736.jpg';

export default function ImgTest() {
    const [st, setSt] = useState<Record<Id, St>>({ L1: 'bekle', B1: 'bekle', P1: 'bekle', P2: 'bekle', P3: 'bekle', R1: 'bekle' });
    const reported = useRef<Set<string>>(new Set());

    const report = (id: string, s: St) => {
        // her durumu tek kez veritabanına yaz (kısa kod, varchar(50))
        const code = `IT:${id}=${s}`;
        if (reported.current.has(code)) return;
        reported.current.add(code);
        fetch('/api/input-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputType: code }),
        }).catch(() => {});
    };

    const mark = (id: Id, s: St) => {
        setSt(prev => ({ ...prev, [id]: s }));
        report(id, s);
    };

    useEffect(() => {
        // 10 sn sonra hâlâ 'bekle' olanları zaman aşımı işaretle ve raporla
        const t = setTimeout(() => {
            setSt(prev => {
                const next = { ...prev };
                (Object.keys(next) as Id[]).forEach(k => {
                    if (next[k] === 'bekle') { next[k] = 't'; report(k, 't'); }
                });
                report('END', 'ok');
                return next;
            });
        }, 10000);
        return () => clearTimeout(t);
    }, []);

    const cell = (s: St) =>
        s === 'ok' ? { text: '✔ GÖRÜNDÜ', color: '#16a34a' } :
        s === 'e' ? { text: '✘ HATA', color: '#dc2626' } :
        s === 't' ? { text: '⏱ ZAMAN AŞIMI', color: '#d97706' } :
                   { text: '… bekliyor', color: '#6b7280' };

    const Row = ({ id, desc }: { id: Id; desc: string }) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid #eee', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, width: 32 }}>{id}</span>
            <span style={{ flex: 1, minWidth: 200, fontSize: 14 }}>{desc}</span>
            <b style={{ color: cell(st[id]).color }}>{cell(st[id]).text}</b>
        </div>
    );

    return (
        <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 720, margin: '0 auto', padding: 20 }}>
            <h2 style={{ fontSize: 18 }}>Görsel Teşhis Sayfası</h2>
            <p style={{ fontSize: 13, color: '#555' }}>Bu sayfa otomatik çalışır, hiçbir şeye dokunma. Sonuçlar aşağıda yeşil/kırmızı görünürken bana haber ver.</p>

            {/* Test görselleri (çoğu görünmez kutu içinde değil, direkt akışta) */}
            <div style={{ display: 'none' }} aria-hidden>
                {/* L1 logosu normalde görünür olsun dedik ama yer kaplamasın diye küçük tutuldu */}

            </div>

            {/* ── Görünen test blokları ── */}
            <div style={{ marginTop: 16 }}>
                <Row id="L1" desc="Logo SVG (bazeline - sende hep çalışan)" />
                <div><img id="t-L1" src={LOGO_SVG} alt="" height={28}
                    onLoad={() => mark('L1', 'ok')} onError={() => mark('L1', 'e')} /></div>

                <Row id="B1" desc="Banner PNG (statik)" />
                <div><img id="t-B1" src={BANNER_PNG} alt=""
                    onLoad={() => mark('B1', 'ok')} onError={() => mark('B1', 'e')} /></div>

                <Row id="P1" desc="Ürün JPG — düz img, eager" />
                <div><img id="t-P1" src={PRODUCT_A} alt="" height={110}
                    onLoad={() => mark('P1', 'ok')} onError={() => mark('P1', 'e')} /></div>

                <Row id="P2" desc="Ürün JPG — ProductCard benzeri konteyner + lazy" />
                <div style={{ position: 'relative', width: 141, height: 141, background: '#fafafa', margin: '4px 0 12px' }}>
                    <img src={PRODUCT_B} alt="" className="object-contain"
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', padding: 14 }}
                        loading="lazy"
                        onLoad={() => mark('P2', 'ok')} onError={() => mark('P2', 'e')} />
                </div>

                <Row id="P3" desc="Ürün JPG — başka ürün, decoding=async" />
                <div><img id="t-P3"
                    src={PRODUCT_A.replace('30486372', '30498109').replace(/30498109_0_MC\/\S+/, '30498109_0_MC/8870314147890_1759478452958.jpg')}
                    alt="" height={110} decoding="async"
                    onLoad={() => mark('P3', 'ok')} onError={() => mark('P3', 'e')} /></div>

                <Row id="R1" desc="REMOTE csfour.com Ürün JPG (dışarıdan - merak)" />
                <div><img id="t-R1" src={REMOTE_JPG} alt="" height={110} referrerPolicy="no-referrer"
                    onLoad={() => mark('R1', 'ok')} onError={() => mark('R1', 'e')} /></div>
            </div>

            <p style={{ marginTop: 20, fontSize: 12, color: '#999' }}>
                Bitince bu sekmeyi kapatıp bana "bitti" de; sonuçların arka planda kaydediliyor.
            </p>
        </div>
    );
}
