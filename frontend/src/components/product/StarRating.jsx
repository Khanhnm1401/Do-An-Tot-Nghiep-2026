import { Rate } from 'antd';
import { colors } from '../../theme/tokens';

/**
 * Rate chỉ để hiển thị — ẩn khỏi a11y tree (Ant Rate disabled
 * bị đọc thành nhiều radio checked). Screen reader dùng aria-label.
 */
export default function StarRating({
  value = 0,
  allowHalf = true,
  style,
  className,
  label,
}) {
  const rating = Number(value) || 0;
  const text =
    label ||
    `${rating.toFixed(1)} trên 5 sao`;

  return (
    <span
      className={className}
      role="img"
      aria-label={text}
      style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 1 }}
    >
      <span aria-hidden="true">
        <Rate
          disabled
          allowHalf={allowHalf}
          value={rating}
          style={{ fontSize: 12, color: colors.star, ...style }}
        />
      </span>
    </span>
  );
}
