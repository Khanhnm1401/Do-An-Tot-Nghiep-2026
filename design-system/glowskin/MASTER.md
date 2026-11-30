# GlowSkin — Design System Master

> Nguồn: UI UX Pro Max (Soft UI Evolution) · **đã adapt** giữ brand be hồng / kem / nâu đất hiện có.  
> Stack: React + Vite + Ant Design (không chuyển Tailwind).  
> Cập nhật: 2026-10-28

## Product

- **Loại:** Beauty / skincare e-commerce (C-end VN)
- **Tone:** dịu, premium nhẹ, chân thật — không neon, không dark mode, không purple AI gradient
- **Pattern storefront:** Hero brand → trust → product grids → footer CTA mềm

## Style

**Soft UI Evolution** (light only)

- Soft multi-layer shadow (rõ hơn flat, nhẹ hơn neumorphism)
- Border-radius 10–14px
- Transition 200–300ms
- Focus ring rõ; tôn trọng `prefers-reduced-motion`

## Colors (canonical — không dùng pink #EC4899 / purple #8B5CF6 của generator)

| Role | Hex | Token / CSS |
|------|-----|-------------|
| Primary / CTA | `#A67C6D` | `dusty` / `--dusty` |
| Primary deep | `#8B6358` | `dustyDeep` / `--dusty-deep` |
| Accent warm | `#C4785A` | `earth` / `--earth` |
| Blush | `#E8C7B8` | `blush` |
| Blush deep | `#D4A99A` | `blushDeep` |
| Background | `#FAF9F6` | `cream` |
| Surface | `#FFFFFF` | `white` |
| Text | `#3D2C28` | `text` |
| Muted | `#7A655C` | `textMuted` |
| Border | `#EDE4DC` | `border` |
| Footer | `#5C4033` | `footer` |
| Star | `#E8A87C` | `star` |
| Error | `#C45C4A` | — |

## Typography

| Role | Font |
|------|------|
| Display / brand / section | **Cormorant Garamond** (`--font-display`) |
| Body / UI | **Be Vietnam Pro** (`--font-body`) |

Không đổi sang Inter (kém hỗ trợ tiếng Việt / generic AI look).

## Effects

```css
--shadow-soft: 0 2px 4px rgba(61, 44, 40, 0.04), 0 8px 24px rgba(61, 44, 40, 0.08);
--shadow-hover: 0 4px 8px rgba(61, 44, 40, 0.06), 0 16px 40px rgba(61, 44, 40, 0.12);
--radius: 12px;
--motion: 220ms;
```

## Layout

- Max content: 1200px (`.gs-container`)
- Hero: brand-first, một headline, một câu, một CTA — soft gradient, không card chồng hero
- Product interaction: card chỉ khi là khối mua hàng (ProductCard)

## Anti-patterns (cấm)

- Purple / indigo gradient, neon
- Emoji làm icon
- Dark mode mặc định
- Đổi stack sang Tailwind
- Hero đầy badge/stat strip

## Pre-delivery

- [ ] Contrast chữ ≥ 4.5:1 trên cream/blush
- [ ] `cursor: pointer` trên clickable
- [ ] Focus visible
- [ ] Hover 150–300ms
- [ ] `prefers-reduced-motion`
- [ ] Responsive 375 / 768 / 1024 / 1440
