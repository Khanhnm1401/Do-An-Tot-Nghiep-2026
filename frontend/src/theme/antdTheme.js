import { colors, radii } from './tokens';

export const antdTheme = {
  token: {
    colorPrimary: colors.dusty,
    colorLink: colors.dustyDeep,
    colorInfo: colors.dusty,
    colorSuccess: colors.dusty,
    colorWarning: colors.earth,
    colorError: colors.error,
    borderRadius: radii.md,
    colorBgLayout: colors.cream,
    colorBgContainer: colors.white,
    colorText: colors.text,
    colorTextSecondary: colors.textMuted,
    colorBorder: colors.border,
    controlOutline: 'rgba(166, 124, 109, 0.35)',
    fontFamily: '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif',
    motionDurationMid: '0.22s',
    motionDurationSlow: '0.32s',
  },
  components: {
    Layout: {
      headerBg: colors.white,
      bodyBg: colors.cream,
      footerBg: colors.footer,
    },
    Button: {
      controlHeight: 42,
      primaryShadow: 'none',
      borderRadius: radii.md,
      fontWeight: 600,
    },
    Card: {
      borderRadiusLG: radii.lg,
    },
    Input: {
      borderRadius: radii.md,
      activeBorderColor: colors.dusty,
      hoverBorderColor: colors.blushDeep,
    },
    Menu: {
      itemSelectedColor: colors.dustyDeep,
      horizontalItemSelectedColor: colors.dustyDeep,
      itemHoverColor: colors.dusty,
    },
  },
};
