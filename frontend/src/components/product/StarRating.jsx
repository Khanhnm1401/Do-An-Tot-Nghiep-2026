import { colors } from '../../theme/tokens';

/**
 * Decorative star rating — no Ant Rate radios in the a11y tree.
 * Screen readers get a single aria-label on the wrapper.
 */
export default function StarRating({
  value = 0,
  allowHalf = true,
  style,
  className,
  label,
}) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const text = label || `${rating.toFixed(1)} trên 5 sao`;
  const size = style?.fontSize ?? 12;

  const stars = [1, 2, 3, 4, 5].map((n) => {
    let fill = 0;
    if (rating >= n) fill = 1;
    else if (allowHalf && rating >= n - 0.5) fill = 0.5;
    return fill;
  });

  return (
    <span
      className={className}
      role="img"
      aria-label={text}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        lineHeight: 1,
        color: colors.star,
        ...style,
        fontSize: size,
      }}
    >
      {stars.map((fill, i) => (
        <StarGlyph key={i} fill={fill} size={size} gradId={`gs-star-${i}-${String(size)}`} />
      ))}
    </span>
  );
}

function StarGlyph({ fill, size, gradId }) {
  const dim = typeof size === 'number' ? size : 12;
  if (fill >= 1) {
    return (
      <svg width={dim} height={dim} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.77l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z"
        />
      </svg>
    );
  }
  if (fill > 0) {
    return (
      <svg width={dim} height={dim} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${gradId})`}
          d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.77l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z"
        />
      </svg>
    );
  }
  return (
    <svg width={dim} height={dim} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        fillOpacity="0.25"
        d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.77l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z"
      />
    </svg>
  );
}
