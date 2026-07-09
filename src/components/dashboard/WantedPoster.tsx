'use client';
import { useState, useRef } from 'react';
import { Camera, Check, X, Pencil, Flame } from 'lucide-react';
import { useStore } from '@/lib/store';

function formatBounty(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* ─── Editable inline field ──────────────────────────────────────────────── */
interface EditableFieldProps {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  style?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
}

function EditableField({ value, onSave, placeholder = '', style, inputStyle }: EditableFieldProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const save   = () => { onSave(draft.trim() || value); setEditing(false); };
  const cancel = () => { setDraft(value); setEditing(false); };

  if (editing) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <input
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel(); }}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: '1px solid rgba(92,46,0,0.6)',
            outline: 'none',
            textAlign: 'center',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            letterSpacing: 'inherit',
            color: 'inherit',
            width: 140,
            ...inputStyle,
          }}
        />
        <button onClick={save}   style={{ color: '#2d5a1b', cursor: 'pointer', background: 'none', border: 'none', padding: 0, lineHeight: 1 }}><Check style={{ width: 12, height: 12 }} /></button>
        <button onClick={cancel} style={{ color: '#7a1e1e', cursor: 'pointer', background: 'none', border: 'none', padding: 0, lineHeight: 1 }}><X    style={{ width: 12, height: 12 }} /></button>
      </span>
    );
  }

  return (
    <span
      onClick={() => { setDraft(value); setEditing(true); }}
      style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, ...style }}
      title="Click to edit"
    >
      {value || <span style={{ opacity: 0.4, fontStyle: 'italic' }}>{placeholder}</span>}
      <Pencil style={{ width: 10, height: 10, opacity: 0.35, flexShrink: 0 }} />
    </span>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function WantedPoster() {
  const { captain, profilePhoto, updateCaptain, setProfilePhoto } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setProfilePhoto(ev.target?.result as string); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
      {/* ── Drop-shadow wrapper (keeps the glow outside the clipped parchment) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 360,
          filter:
            'drop-shadow(0 2px 4px rgba(0,0,0,0.35)) drop-shadow(0 12px 32px rgba(0,0,0,0.65)) drop-shadow(0 32px 64px rgba(0,0,0,0.4))',
          transition: 'filter 0.35s ease, transform 0.35s ease',
        }}
        className="poster-root"
      >
        <style>{`
          .poster-root:hover {
            filter:
              drop-shadow(0 4px 6px rgba(0,0,0,0.4))
              drop-shadow(0 20px 48px rgba(0,0,0,0.75))
              drop-shadow(0 40px 80px rgba(0,0,0,0.45)) !important;
            transform: translateY(-3px);
          }
        `}</style>

        {/* ── Parchment body */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 3,
            background:
              'linear-gradient(168deg, #f0dca8 0%, #e2c07a 18%, #cfa956 38%, #d8bc78 58%, #e8cf94 80%, #f2dfa8 100%)',
          }}
        >
          {/* Paper grain texture */}
          <div
            aria-hidden
            style={{
              position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
              backgroundImage: `
                radial-gradient(ellipse at 15% 25%, rgba(110,60,10,0.14) 0%, transparent 55%),
                radial-gradient(ellipse at 85% 75%, rgba(80,40,8,0.12) 0%, transparent 50%),
                radial-gradient(ellipse at 50% 5%,  rgba(190,140,60,0.10) 0%, transparent 40%),
                radial-gradient(ellipse at 70% 40%, rgba(150,100,30,0.07) 0%, transparent 35%)
              `,
            }}
          />

          {/* Burnt edge vignette — all 4 sides */}
          <div aria-hidden style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
            background:`
              linear-gradient(to bottom, rgba(48,20,2,0.62) 0%, transparent 14%),
              linear-gradient(to top,    rgba(36,14,1,0.65) 0%, transparent 16%),
              linear-gradient(to right,  rgba(48,20,2,0.50) 0%, transparent 12%),
              linear-gradient(to left,   rgba(48,20,2,0.50) 0%, transparent 12%)
            `
          }} />

          {/* Outer decorative border — double rule */}
          <div aria-hidden style={{
            position:'absolute', inset:10, zIndex:3, pointerEvents:'none',
            border:'2px solid rgba(92,46,0,0.55)',
            boxShadow:'inset 0 0 0 4px rgba(92,46,0,0.2)',
          }} />

          {/* ── CONTENT ──────────────────────────────────── */}
          <div style={{ position:'relative', zIndex:10, padding:'22px 20px 18px' }}>

            {/* Marine authority */}
            <p style={{
              fontFamily:"'Courier New', Courier, monospace",
              fontSize:8, fontWeight:900, letterSpacing:'0.35em',
              textAlign:'center', color:'#4a2200', textTransform:'uppercase',
              marginBottom:4, opacity:0.75,
            }}>
              ✦ Marine Headquarters ✦
            </p>

            {/* ── WANTED ─────────────────────────────────────── */}
            <div style={{ textAlign:'center', lineHeight:0.88, marginBottom:3 }}>
              <span style={{
                fontFamily:"'Georgia','Times New Roman',serif",
                fontSize:46, fontWeight:900, letterSpacing:'0.04em',
                color:'#110600', display:'block',
                textShadow:'2px 3px 0 rgba(80,30,0,0.28)',
              }}>
                WANTED
              </span>
            </div>

            {/* DEAD OR ALIVE */}
            <div style={{ textAlign:'center', marginBottom:10 }}>
              <span style={{
                display:'inline-block',
                fontFamily:"'Georgia','Times New Roman',serif",
                fontSize:13, fontWeight:700, letterSpacing:'0.28em',
                color:'#f5eccc', textTransform:'uppercase',
                background:'#3e1200',
                padding:'3px 14px',
                borderTop:'1.5px solid #7a3800', borderBottom:'1.5px solid #7a3800',
              }}>
                DEAD OR ALIVE
              </span>
            </div>

            {/* Divider */}
            <div style={{
              height:2,
              background:'linear-gradient(to right, transparent, #7a3800, #4a2200, #7a3800, transparent)',
              marginBottom:12, borderRadius:1,
            }} />

            {/* Portrait frame */}
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                position:'relative', margin:'0 auto 12px',
                width:190, height:216,
                cursor:'pointer',
              }}
              className="poster-photo-wrapper"
            >
              <style>{`
                .poster-photo-wrapper:hover .poster-photo-overlay { opacity: 1 !important; }
              `}</style>

              {/* Double-rule picture frame */}
              <div aria-hidden style={{
                position:'absolute', inset:-5,
                border:'3px solid #4a2200',
                outline:'1.5px solid #8b4513',
                outlineOffset:4,
                boxShadow:'inset 0 0 16px rgba(0,0,0,0.22), 0 6px 18px rgba(0,0,0,0.45)',
              }} />

              {/* Dark corner stamps (four solid squares at corners) */}
              {[{top:0,left:0},{top:0,right:0},{bottom:0,right:0},{bottom:0,left:0}].map((pos,i) => (
                <div key={i} aria-hidden style={{
                  position:'absolute', width:16, height:16,
                  background:'#3d1800', zIndex:4, ...pos,
                }} />
              ))}

              {/* Photo area */}
              <div style={{
                position:'absolute', inset:0, overflow:'hidden',
                background:'#c0a060', display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Captain portrait"
                    style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
                ) : (
                  <div style={{ textAlign:'center', opacity:0.45 }}>
                    <span style={{
                      fontFamily:"'Georgia',serif",
                      fontSize:60, fontWeight:900, color:'#3d1800', display:'block', lineHeight:1,
                    }}>
                      {captain.name.charAt(0) || '?'}
                    </span>
                    <span style={{
                      fontFamily:"'Courier New',monospace",
                      fontSize:8, letterSpacing:'0.2em', textTransform:'uppercase', color:'#3d1800',
                    }}>
                      Tap to upload
                    </span>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="poster-photo-overlay" style={{
                  position:'absolute', inset:0, background:'rgba(20,6,0,0.68)',
                  display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8,
                  opacity:0, transition:'opacity 0.3s',
                }}>
                  <Camera style={{ width:28, height:28, color:'#e8c97a' }} />
                  <span style={{
                    fontFamily:"'Courier New',monospace",
                    fontSize:8, letterSpacing:'0.25em', textTransform:'uppercase', color:'#e8c97a', fontWeight:700,
                  }}>Upload Photo</span>
                </div>
              </div>
            </div>

            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handlePhotoUpload} />

            {/* Captain Name */}
            <div style={{ textAlign:'center', marginBottom:3 }}>
              <span style={{
                fontFamily:"'Georgia','Times New Roman',serif",
                fontSize:20, fontWeight:900, letterSpacing:'0.16em',
                textTransform:'uppercase', color:'#110600', display:'inline-block',
                textShadow:'1px 1px 0 rgba(80,30,0,0.22)',
              }}>
                <EditableField
                  value={captain.name}
                  onSave={v => updateCaptain({ name: v })}
                  placeholder="CAPTAIN NAME"
                />
              </span>
            </div>

            {/* Crew Name */}
            <div style={{ textAlign:'center', marginBottom:14 }}>
              <span style={{
                fontFamily:"'Courier New',Courier,monospace",
                fontSize:9, fontWeight:700, letterSpacing:'0.28em',
                textTransform:'uppercase', color:'#4a2200', opacity:0.82,
              }}>
                <EditableField
                  value={captain.crewName ?? 'Unknown Crew'}
                  onSave={v => updateCaptain({ crewName: v } as any)}
                  placeholder="Crew Name"
                />
              </span>
            </div>

            {/* Divider */}
            <div style={{
              height:2,
              background:'linear-gradient(to right, transparent, #7a3800, #4a2200, #7a3800, transparent)',
              marginBottom:10, borderRadius:1,
            }} />

            {/* Bounty label */}
            <p style={{
              fontFamily:"'Courier New',Courier,monospace",
              fontSize:8, fontWeight:900, letterSpacing:'0.55em',
              textAlign:'center', color:'#4a2200', textTransform:'uppercase',
              marginBottom:3, opacity:0.75,
            }}>
              Bounty
            </p>

            {/* Bounty amount */}
            <div style={{ textAlign:'center', marginBottom:12 }}>
              <span style={{
                fontFamily:"'Georgia','Times New Roman',serif",
                fontSize:30, fontWeight:900, color:'#110600',
                letterSpacing:'0.04em',
                textShadow:'1px 2px 0 rgba(80,30,0,0.28)',
              }}>
                B${formatBounty(captain.bounty)}
              </span>
            </div>

            {/* Footer row — streak + title */}
            <div style={{
              display:'flex', alignItems:'center', justifyContent:'space-between',
              borderTop:'1px solid rgba(92,46,0,0.35)', paddingTop:8,
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                <Flame style={{ width:12, height:12, color:'#7a3800' }} />
                <span style={{
                  fontFamily:"'Courier New',monospace",
                  fontSize:8, letterSpacing:'0.18em', textTransform:'uppercase',
                  color:'#4a2200', fontWeight:700,
                }}>
                  {captain.streak}d streak
                </span>
              </div>
              <span style={{
                fontFamily:"'Courier New',monospace",
                fontSize:8, letterSpacing:'0.18em', textTransform:'uppercase',
                color:'#4a2200', opacity:0.65, fontWeight:700,
              }}>
                <EditableField
                  value={captain.title}
                  onSave={v => updateCaptain({ title: v })}
                  placeholder="Title"
                />
              </span>
            </div>

          </div>{/* /content */}

          {/* Aged spots — subtle paper stains */}
          <div aria-hidden style={{
            position:'absolute', bottom:12, left:14, width:50, height:50,
            borderRadius:'50%', pointerEvents:'none', zIndex:2,
            background:'radial-gradient(circle, rgba(60,25,0,0.15) 0%, transparent 70%)',
          }} />
          <div aria-hidden style={{
            position:'absolute', top:40, right:10, width:30, height:60,
            borderRadius:'50%', pointerEvents:'none', zIndex:2,
            background:'radial-gradient(circle, rgba(60,25,0,0.10) 0%, transparent 70%)',
          }} />
        </div>{/* /parchment */}
      </div>{/* /shadow wrapper */}
    </div>
  );
}
