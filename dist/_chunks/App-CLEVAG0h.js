"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const jsxRuntime = require("react/jsx-runtime");
const admin = require("@strapi/strapi/admin");
const reactRouterDom = require("react-router-dom");
const designSystem = require("@strapi/design-system");
const icons = require("@strapi/icons");
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const react = require("react");
const styled = require("styled-components");
const chart_js = require("chart.js");
const reactChartjs2 = require("react-chartjs-2");
const _interopDefault = (e) => e && e.__esModule ? e : { default: e };
const dayjs__default = /* @__PURE__ */ _interopDefault(dayjs);
const utc__default = /* @__PURE__ */ _interopDefault(utc);
const styled__default = /* @__PURE__ */ _interopDefault(styled);
const ORDER_STATUS_META = {
  0: {
    code: 0,
    key: "pending",
    label: "Pending",
    fullLabel: "Pending Payment",
    tone: "warning",
    chartColor: "#D9822F"
  },
  1: {
    code: 1,
    key: "paid",
    label: "Paid",
    fullLabel: "Paid (Ready to Ship)",
    tone: "success",
    chartColor: "#328048"
  },
  2: {
    code: 2,
    key: "shipped",
    label: "Shipped",
    fullLabel: "Shipped",
    tone: "primary",
    chartColor: "#4945FF"
  },
  3: {
    code: 3,
    key: "canceled",
    label: "Canceled",
    fullLabel: "Canceled",
    tone: "danger",
    chartColor: "#D02B20"
  },
  4: {
    code: 4,
    key: "expired",
    label: "Expired",
    fullLabel: "Expired",
    tone: "neutral",
    chartColor: "#8E8EA9"
  },
  5: {
    code: 5,
    key: "canceled_admin",
    label: "Canceled Admin",
    fullLabel: "Canceled by Admin",
    tone: "danger",
    chartColor: "#B72B1A"
  },
  999: {
    code: 999,
    key: "verification",
    label: "Need Verification",
    fullLabel: "Need Verification",
    tone: "alternative",
    chartColor: "#9736E8"
  }
};
const getOrderStatusMeta = (statusCode) => {
  const num = Number(statusCode ?? 0);
  return ORDER_STATUS_META[num] || {
    code: num,
    key: "unknown",
    label: `Status ${num}`,
    fullLabel: `Status ${num}`,
    tone: "neutral",
    chartColor: "#8E8EA9"
  };
};
const formatNumber = (value = 0) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "0";
  return new Intl.NumberFormat("id-ID").format(Math.round(num));
};
const formatIDR = (value = 0, { compact = false, showDecimals = false } = {}) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "Rp 0";
  if (compact) {
    const abs = Math.abs(num);
    const sign = num < 0 ? "-" : "";
    if (abs >= 1e9) {
      return `${sign}Rp ${(abs / 1e9).toFixed(abs >= 1e10 ? 1 : 2).replace(".", ",")} M`;
    }
    if (abs >= 1e6) {
      return `${sign}Rp ${(abs / 1e6).toFixed(abs >= 1e8 ? 0 : 1).replace(".", ",")} jt`;
    }
    if (abs >= 1e3) {
      return `${sign}Rp ${(abs / 1e3).toFixed(0)} rb`;
    }
    return `${sign}Rp ${formatNumber(abs)}`;
  }
  return `Rp ${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0
  }).format(num)}`;
};
const formatPercent = (value = 0, decimals = 1) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "0%";
  return `${num.toFixed(decimals)}%`;
};
const formatDateTime = (value, pattern = "DD MMM YYYY, HH:mm") => {
  if (!value) return "-";
  const d = dayjs__default.default(value);
  return d.isValid() ? d.format(pattern) : "-";
};
const formatRelativeTime = (value) => {
  if (!value) return "";
  const d = dayjs__default.default(value);
  if (!d.isValid()) return "";
  const diffMin = dayjs__default.default().diff(d, "minute");
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return d.format("DD MMM YYYY");
};
const copyToClipboard = async (text) => {
  if (!text) return false;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(text));
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = String(text);
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
};
const pulse = styled.keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(50, 128, 72, 0.55);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(50, 128, 72, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(50, 128, 72, 0);
  }
`;
const shimmer = styled.keyframes`
  0% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.85;
  }
  100% {
    opacity: 0.45;
  }
`;
const DashboardContainer = styled__default.default(designSystem.Box)`
  width: 100%;
  padding: 28px 32px 48px;

  @media (max-width: 960px) {
    padding: 20px 16px 36px;
  }
`;
const HeaderDivider = styled__default.default(designSystem.Box)`
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  padding-bottom: 20px;
  margin-bottom: 20px;
`;
const PanelCard = styled__default.default(designSystem.Box)`
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
`;
const PanelHeader = styled__default.default(designSystem.Flex)`
  padding: 16px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  gap: 12px;
  flex-wrap: wrap;
`;
const ToolbarCard = styled__default.default(designSystem.Box)`
  width: 100%;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  border-radius: 10px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
`;
const KpiGrid = styled__default.default.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;

  @media (max-width: 1320px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 780px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;
const StatusStripGrid = styled__default.default.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;

  @media (max-width: 1180px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 680px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;
const ChartsGrid = styled__default.default.div`
  display: grid;
  grid-template-columns: minmax(0, 2.05fr) minmax(0, 1fr);
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 1180px) {
    grid-template-columns: 1fr;
  }
`;
const InsightsGrid = styled__default.default.div`
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 1320px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;
const HealthGrid = styled__default.default.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;
const KpiCardShell = styled__default.default.div`
  position: relative;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  border-radius: 10px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success500;
  if ($tone === "warning") return theme.colors.warning500;
  if ($tone === "danger") return theme.colors.danger500;
  if ($tone === "alternative") return theme.colors.alternative500;
  if ($tone === "secondary") return theme.colors.secondary500;
  return theme.colors.primary600;
}};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.neutral300};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }
`;
const ToneIconBox = styled__default.default.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success100;
  if ($tone === "warning") return theme.colors.warning100;
  if ($tone === "danger") return theme.colors.danger100;
  if ($tone === "alternative") return theme.colors.alternative100;
  if ($tone === "secondary") return theme.colors.secondary100;
  if ($tone === "neutral") return theme.colors.neutral150;
  return theme.colors.primary100;
}};
  color: ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success700;
  if ($tone === "warning") return theme.colors.warning700;
  if ($tone === "danger") return theme.colors.danger700;
  if ($tone === "alternative") return theme.colors.alternative700;
  if ($tone === "secondary") return theme.colors.secondary700;
  if ($tone === "neutral") return theme.colors.neutral700;
  return theme.colors.primary600;
}};

  svg {
    width: 18px;
    height: 18px;
  }
`;
const KpiValueText = styled__default.default(designSystem.Typography)`
  font-size: 2.2rem;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
`;
const StatusTileButton = styled__default.default.button`
  text-align: left;
  width: 100%;
  background: ${({ theme, $active, $tone }) => {
  if (!$active) return theme.colors.neutral0;
  if ($tone === "success") return theme.colors.success100;
  if ($tone === "warning") return theme.colors.warning100;
  if ($tone === "danger") return theme.colors.danger100;
  if ($tone === "alternative") return theme.colors.alternative100;
  if ($tone === "primary") return theme.colors.primary100;
  return theme.colors.neutral150;
}};
  border: 1.5px solid
    ${({ theme, $active, $tone }) => {
  if (!$active) return theme.colors.neutral150;
  if ($tone === "success") return theme.colors.success500;
  if ($tone === "warning") return theme.colors.warning500;
  if ($tone === "danger") return theme.colors.danger500;
  if ($tone === "alternative") return theme.colors.alternative500;
  if ($tone === "primary") return theme.colors.primary600;
  return theme.colors.neutral500;
}};
  border-radius: 9px;
  padding: 12px 14px;
  cursor: pointer;
  transition: all 0.15s ease;
  display: flex;
  flex-direction: column;
  gap: 6px;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
    transform: translateY(-1px);
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
  }
`;
const DeltaChip = styled__default.default.span`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${({ theme, $state }) => {
  if ($state === "positive") return theme.colors.success100;
  if ($state === "negative") return theme.colors.danger100;
  return theme.colors.neutral150;
}};
  color: ${({ theme, $state }) => {
  if ($state === "positive") return theme.colors.success700;
  if ($state === "negative") return theme.colors.danger700;
  return theme.colors.neutral600;
}};

  svg {
    width: 10px;
    height: 10px;
  }
`;
const DeltaBadge = ({ delta, invert = false, suffix = "%" }) => {
  if (!delta) return null;
  const pct = Number(delta.percentChange ?? 0);
  const trend = delta.trend || "flat";
  let state = "flat";
  if (trend === "up") state = invert ? "negative" : "positive";
  else if (trend === "down") state = invert ? "positive" : "negative";
  const formatted = `${pct > 0 ? "+" : ""}${pct.toFixed(1)}${suffix}`;
  return /* @__PURE__ */ jsxRuntime.jsxs(DeltaChip, { $state: state, title: `Previous period: ${delta.previous}`, children: [
    trend === "up" && /* @__PURE__ */ jsxRuntime.jsx(icons.ArrowUp, {}),
    trend === "down" && /* @__PURE__ */ jsxRuntime.jsx(icons.ArrowDown, {}),
    trend === "flat" && /* @__PURE__ */ jsxRuntime.jsx(icons.Minus, {}),
    /* @__PURE__ */ jsxRuntime.jsx("span", { children: formatted })
  ] });
};
const TonePill = styled__default.default.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: ${({ $compact }) => $compact ? "2px 8px" : "3px 10px"};
  border-radius: 999px;
  font-size: ${({ $compact }) => $compact ? "1.1rem" : "1.15rem"};
  font-weight: 700;
  white-space: nowrap;
  background: ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success100;
  if ($tone === "warning") return theme.colors.warning100;
  if ($tone === "danger") return theme.colors.danger100;
  if ($tone === "primary") return theme.colors.primary100;
  if ($tone === "alternative") return theme.colors.alternative100;
  if ($tone === "secondary") return theme.colors.secondary100;
  return theme.colors.neutral150;
}};
  color: ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success700;
  if ($tone === "warning") return theme.colors.warning700;
  if ($tone === "danger") return theme.colors.danger700;
  if ($tone === "primary") return theme.colors.primary700;
  if ($tone === "alternative") return theme.colors.alternative700;
  if ($tone === "secondary") return theme.colors.secondary700;
  return theme.colors.neutral700;
}};
  border: 1px solid
    ${({ theme, $tone }) => {
  if ($tone === "success") return theme.colors.success200;
  if ($tone === "warning") return theme.colors.warning200;
  if ($tone === "danger") return theme.colors.danger200;
  if ($tone === "primary") return theme.colors.primary200;
  if ($tone === "alternative") return theme.colors.alternative200;
  if ($tone === "secondary") return theme.colors.secondary200;
  return theme.colors.neutral200;
}};
`;
const PillDot = styled__default.default.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
`;
const StatusPill = ({ tone = "neutral", dot = false, compact = false, children }) => /* @__PURE__ */ jsxRuntime.jsxs(TonePill, { $tone: tone, $compact: compact, children: [
  dot && /* @__PURE__ */ jsxRuntime.jsx(PillDot, {}),
  /* @__PURE__ */ jsxRuntime.jsx("span", { children })
] });
const LivePill = styled__default.default.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  background: ${({ theme }) => theme.colors.success100};
  color: ${({ theme }) => theme.colors.success700};
  border: 1px solid ${({ theme }) => theme.colors.success200};
`;
const PulseDot = styled__default.default.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.success600};
  animation: ${pulse} 2s infinite;
`;
const LiveBadge = ({ label = "LIVE" }) => /* @__PURE__ */ jsxRuntime.jsxs(LivePill, { children: [
  /* @__PURE__ */ jsxRuntime.jsx(PulseDot, {}),
  /* @__PURE__ */ jsxRuntime.jsx("span", { children: label })
] });
const SegmentedGroup = styled__default.default.div`
  display: inline-flex;
  padding: 3px;
  border-radius: 7px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  flex-wrap: wrap;
`;
const SegmentedBtn = styled__default.default.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 5px;
  border: none;
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
  background: ${({ theme, $active }) => $active ? theme.colors.neutral0 : "transparent"};
  color: ${({ theme, $active }) => $active ? theme.colors.primary600 : theme.colors.neutral600};
  box-shadow: ${({ $active }) => $active ? "0 1px 3px rgba(0,0,0,0.08)" : "none"};

  &:hover {
    color: ${({ theme, $active }) => $active ? theme.colors.primary600 : theme.colors.neutral800};
  }

  svg {
    width: 13px;
    height: 13px;
  }
`;
const PresetBtn = styled__default.default.button`
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme, $active }) => $active ? theme.colors.primary600 : theme.colors.neutral200};
  background: ${({ theme, $active }) => $active ? theme.colors.primary100 : theme.colors.neutral0};
  color: ${({ theme, $active }) => $active ? theme.colors.primary700 : theme.colors.neutral700};
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
    color: ${({ theme }) => theme.colors.primary600};
  }
`;
const ProgressTrack = styled__default.default.div`
  width: 100%;
  height: ${({ $height }) => $height || "6px"};
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.neutral150};
  overflow: hidden;
`;
const ProgressFill = styled__default.default.div`
  height: 100%;
  width: ${({ $pct }) => `${Math.max(0, Math.min(100, Number($pct) || 0))}%`};
  border-radius: 999px;
  transition: width 0.3s ease;
  background: ${({ theme, $tone, $color }) => {
  if ($color) return $color;
  if ($tone === "success") return theme.colors.success500;
  if ($tone === "warning") return theme.colors.warning500;
  if ($tone === "danger") return theme.colors.danger500;
  if ($tone === "alternative") return theme.colors.alternative500;
  if ($tone === "secondary") return theme.colors.secondary500;
  return theme.colors.primary600;
}};
`;
const RankBadge = styled__default.default.span`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  font-weight: 700;
  flex-shrink: 0;
  background: ${({ theme, $rank }) => {
  if ($rank === 1) return theme.colors.warning100;
  if ($rank === 2) return theme.colors.primary100;
  if ($rank === 3) return theme.colors.success100;
  return theme.colors.neutral100;
}};
  color: ${({ theme, $rank }) => {
  if ($rank === 1) return theme.colors.warning700;
  if ($rank === 2) return theme.colors.primary700;
  if ($rank === 3) return theme.colors.success700;
  return theme.colors.neutral600;
}};
`;
const CopyBtn = styled__default.default.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid
    ${({ theme, $copied }) => $copied ? theme.colors.success200 : theme.colors.neutral200};
  background: ${({ theme, $copied }) => $copied ? theme.colors.success100 : theme.colors.neutral100};
  color: ${({ theme, $copied }) => $copied ? theme.colors.success700 : theme.colors.neutral800};
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
  max-width: 100%;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
    color: ${({ theme }) => theme.colors.primary600};
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  svg {
    width: 11px;
    height: 11px;
    flex-shrink: 0;
  }
`;
const CopyableCode = ({ value, displayValue, title = "Copy" }) => {
  const [copied, setCopied] = react.useState(false);
  const handleCopy = async (e) => {
    e.stopPropagation();
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(
    CopyBtn,
    {
      type: "button",
      $copied: copied,
      onClick: handleCopy,
      title: copied ? "Copied!" : `${title}: ${value}`,
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { children: copied ? "Copied" : displayValue || value }),
        copied ? /* @__PURE__ */ jsxRuntime.jsx(icons.Check, {}) : /* @__PURE__ */ jsxRuntime.jsx(icons.Duplicate, {})
      ]
    }
  );
};
const SkeletonBlock = styled__default.default.div`
  width: ${({ $width }) => $width || "100%"};
  height: ${({ $height }) => $height || "20px"};
  border-radius: ${({ $radius }) => $radius || "6px"};
  background: ${({ theme }) => theme.colors.neutral150};
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;
const EmptyStateBox = styled__default.default(designSystem.Flex)`
  padding: 36px 20px;
  text-align: center;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.neutral500};
`;
chart_js.Chart.register(
  chart_js.ArcElement,
  chart_js.BarController,
  chart_js.BarElement,
  chart_js.CategoryScale,
  chart_js.DoughnutController,
  chart_js.Filler,
  chart_js.Legend,
  chart_js.LinearScale,
  chart_js.LineController,
  chart_js.LineElement,
  chart_js.PointElement,
  chart_js.Tooltip
);
const ChartCanvasWrapper = styled__default.default.div`
  position: relative;
  width: 100%;
  height: 330px;
  padding: 16px 20px 18px;
`;
const DoughnutWrapper = styled__default.default.div`
  position: relative;
  width: 176px;
  height: 176px;
  margin: 0 auto;
`;
const DoughnutCenter = styled__default.default.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  text-align: center;
`;
const LegendList = styled__default.default.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
`;
const LegendRow = styled__default.default(designSystem.Flex)`
  padding: 5px 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.neutral100};
`;
const ColorSwatch = styled__default.default.span`
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex-shrink: 0;
  background: ${({ $color }) => $color};
`;
const SplitBarTrack = styled__default.default.div`
  display: flex;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.neutral150};
`;
const SplitBarSegment = styled__default.default.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background: ${({ $color }) => $color};
  transition: width 0.3s ease;
`;
const AnalyticsCharts = ({ data, loading }) => {
  const theme = styled.useTheme();
  const [chartMode, setChartMode] = react.useState("revenue");
  const series = data?.series || [];
  const statusBreakdown = data?.statusBreakdown || [];
  const summary = data?.summary || {};
  const granularity = data?.meta?.granularity || "day";
  const colors = theme?.colors || {};
  const gridColor = colors.neutral150 || "#EAEAEF";
  const textColor = colors.neutral600 || "#666687";
  const tooltipBg = colors.neutral900 || "#212134";
  const tooltipText = colors.neutral0 || "#FFFFFF";
  const mainChartData = react.useMemo(() => {
    const labels = series.map((b) => b.label);
    if (chartMode === "statuses") {
      return {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Shipped",
            data: series.map((b) => b.shipped),
            backgroundColor: "#4945FF",
            borderRadius: 3,
            stack: "status"
          },
          {
            type: "bar",
            label: "Paid",
            data: series.map((b) => b.paid),
            backgroundColor: "#328048",
            borderRadius: 3,
            stack: "status"
          },
          {
            type: "bar",
            label: "Pending",
            data: series.map((b) => b.pending),
            backgroundColor: "#D9822F",
            borderRadius: 3,
            stack: "status"
          },
          {
            type: "bar",
            label: "Canceled",
            data: series.map((b) => b.canceled),
            backgroundColor: "#D02B20",
            borderRadius: 3,
            stack: "status"
          },
          {
            type: "bar",
            label: "Expired",
            data: series.map((b) => b.expired),
            backgroundColor: "#8E8EA9",
            borderRadius: 3,
            stack: "status"
          }
        ]
      };
    }
    if (chartMode === "financial") {
      return {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Shipped Revenue",
            data: series.map((b) => b.revenueShipped),
            backgroundColor: "rgba(73, 69, 255, 0.85)",
            borderRadius: 4,
            stack: "rev"
          },
          {
            type: "bar",
            label: "Paid Revenue (Awaiting Ship)",
            data: series.map((b) => b.revenuePaid),
            backgroundColor: "rgba(50, 128, 72, 0.85)",
            borderRadius: 4,
            stack: "rev"
          },
          {
            type: "line",
            label: "Promo Discounts",
            data: series.map((b) => b.discount),
            borderColor: "#D9822F",
            backgroundColor: "#D9822F",
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 3,
            tension: 0.3
          }
        ]
      };
    }
    return {
      labels,
      datasets: [
        {
          type: "line",
          label: "Revenue (Paid + Shipped)",
          data: series.map((b) => b.revenue),
          borderColor: "#4945FF",
          backgroundColor: "rgba(73, 69, 255, 0.12)",
          borderWidth: 2.5,
          pointRadius: series.length > 35 ? 1.5 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: "#4945FF",
          fill: true,
          tension: 0.35,
          yAxisID: "y",
          order: 1
        },
        {
          type: "bar",
          label: "Paid & Shipped Orders",
          data: series.map((b) => b.successfulOrders),
          backgroundColor: "rgba(50, 128, 72, 0.78)",
          borderRadius: 4,
          maxBarThickness: 26,
          yAxisID: "y1",
          order: 2
        },
        {
          type: "bar",
          label: "Total Orders",
          data: series.map((b) => b.orders),
          backgroundColor: "rgba(142, 142, 169, 0.32)",
          borderRadius: 4,
          maxBarThickness: 26,
          yAxisID: "y1",
          order: 3
        }
      ]
    };
  }, [series, chartMode]);
  const mainChartOptions = react.useMemo(() => {
    const isMoneyPrimary = chartMode === "revenue" || chartMode === "financial";
    const isStacked = chartMode === "statuses" || chartMode === "financial";
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: textColor,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            boxHeight: 8,
            padding: 14,
            font: { size: 11, weight: "600" }
          }
        },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          padding: 12,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            title: (items) => {
              const idx = items?.[0]?.dataIndex;
              return series[idx]?.fullLabel || items?.[0]?.label || "";
            },
            label: (ctx) => {
              const label = ctx.dataset.label || "";
              const val = ctx.parsed.y ?? 0;
              const isCurrencySeries = ctx.dataset.yAxisID === "y" || chartMode === "financial";
              if (isCurrencySeries) {
                return ` ${label}: ${formatIDR(val)}`;
              }
              return ` ${label}: ${formatNumber(val)} orders`;
            }
          }
        }
      },
      scales: {
        x: {
          stacked: isStacked,
          grid: { display: false },
          ticks: {
            color: textColor,
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 12,
            font: { size: 11 }
          }
        },
        y: {
          type: "linear",
          position: "left",
          stacked: chartMode === "statuses",
          beginAtZero: true,
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            font: { size: 11 },
            callback: (val) => isMoneyPrimary ? formatIDR(val, { compact: true }) : formatNumber(val)
          }
        },
        ...chartMode === "revenue" ? {
          y1: {
            type: "linear",
            position: "right",
            beginAtZero: true,
            grid: { drawOnChartArea: false },
            ticks: {
              color: textColor,
              precision: 0,
              font: { size: 11 },
              callback: (val) => formatNumber(val)
            }
          }
        } : {}
      }
    };
  }, [chartMode, gridColor, textColor, tooltipBg, tooltipText, series]);
  const visibleStatuses = react.useMemo(
    () => statusBreakdown.filter((s) => Number(s.code) !== 999),
    [statusBreakdown]
  );
  const nonZeroStatuses = react.useMemo(
    () => visibleStatuses.filter((s) => s.count > 0),
    [visibleStatuses]
  );
  const doughnutData = react.useMemo(() => {
    if (nonZeroStatuses.length === 0) {
      return {
        labels: ["No Orders"],
        datasets: [
          {
            data: [1],
            backgroundColor: [colors.neutral200 || "#DCDCE4"],
            borderWidth: 0
          }
        ]
      };
    }
    return {
      labels: nonZeroStatuses.map((s) => s.label),
      datasets: [
        {
          data: nonZeroStatuses.map((s) => s.count),
          backgroundColor: nonZeroStatuses.map((s) => getOrderStatusMeta(s.code).chartColor),
          borderColor: colors.neutral0 || "#FFFFFF",
          borderWidth: 2,
          hoverOffset: 5
        }
      ]
    };
  }, [nonZeroStatuses, colors]);
  const doughnutOptions = react.useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: nonZeroStatuses.length > 0,
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const item = nonZeroStatuses[ctx.dataIndex];
              if (!item) return "";
              return ` ${item.label}: ${formatNumber(item.count)} (${formatPercent(item.share)}) • ${formatIDR(item.revenue, { compact: true })}`;
            }
          }
        }
      }
    }),
    [nonZeroStatuses, tooltipBg, tooltipText]
  );
  const orderTypeSplit = summary?.orderTypeSplit || {
    readyStock: { orders: 0, revenue: 0 },
    preOrder: { orders: 0, revenue: 0 }
  };
  const totalTypedOrders = (orderTypeSplit.readyStock?.orders || 0) + (orderTypeSplit.preOrder?.orders || 0);
  const readyPct = totalTypedOrders > 0 ? Math.round((orderTypeSplit.readyStock?.orders || 0) / totalTypedOrders * 100) : 0;
  const poPct = totalTypedOrders > 0 ? 100 - readyPct : 0;
  const actionNeeded = summary?.actionNeeded || {};
  const totalPaidToShip = actionNeeded.toShip || 0;
  const awbReadyPct = totalPaidToShip > 0 ? Math.round((actionNeeded.paidWithAwb || 0) / totalPaidToShip * 100) : 100;
  const granularityLabel = granularity === "hour" ? "Hourly" : granularity === "month" ? "Monthly" : "Daily";
  return /* @__PURE__ */ jsxRuntime.jsxs(ChartsGrid, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "primary600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.PresentationChart, { width: 18, height: 18 }) }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Sales & Orders Trend" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              granularityLabel,
              " performance across selected period"
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(SegmentedGroup, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(
            SegmentedBtn,
            {
              type: "button",
              $active: chartMode === "revenue",
              onClick: () => setChartMode("revenue"),
              children: "Revenue & Orders"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsx(
            SegmentedBtn,
            {
              type: "button",
              $active: chartMode === "statuses",
              onClick: () => setChartMode("statuses"),
              children: "By Status"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsx(
            SegmentedBtn,
            {
              type: "button",
              $active: chartMode === "financial",
              onClick: () => setChartMode("financial"),
              children: "Financial Flow"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(ChartCanvasWrapper, { children: loading ? /* @__PURE__ */ jsxRuntime.jsxs(
        designSystem.Flex,
        {
          direction: "column",
          alignItems: "stretch",
          gap: 3,
          style: { height: "100%", width: "100%" },
          justifyContent: "center",
          children: [
            /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "24px", $width: "38%" }),
            /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "220px", $width: "100%", $radius: "8px" })
          ]
        }
      ) : series.length === 0 ? /* @__PURE__ */ jsxRuntime.jsxs(EmptyStateBox, { style: { height: "100%" }, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", textColor: "neutral600", children: "No chart data available" }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "Adjust the date range or order type filter to view analytics." })
      ] }) : /* @__PURE__ */ jsxRuntime.jsx(
        reactChartjs2.Chart,
        {
          type: "bar",
          data: mainChartData,
          options: mainChartOptions
        },
        chartMode
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { style: { display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "primary600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.ChartPie, { width: 18, height: 18 }) }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Order Distribution" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Status mix & fulfillment readiness" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: "primary", compact: true, children: [
          formatPercent(summary?.conversionRate || 0),
          " Paid"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 5, style: { flexGrow: 1 }, children: loading ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", gap: 4, alignItems: "center", children: [
        /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $width: "160px", $height: "160px", $radius: "999px" }),
        /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "28px" }),
        /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "28px" }),
        /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "28px" })
      ] }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(DoughnutWrapper, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(reactChartjs2.Doughnut, { data: doughnutData, options: doughnutOptions }),
          /* @__PURE__ */ jsxRuntime.jsxs(DoughnutCenter, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "alpha", fontWeight: "bold", style: { fontSize: "2.2rem", lineHeight: 1.1 }, children: formatNumber(summary?.totalOrders || 0) }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Total Orders" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(LegendList, { children: (nonZeroStatuses.length > 0 ? nonZeroStatuses : visibleStatuses.slice(0, 4)).map(
          (item) => {
            const meta = getOrderStatusMeta(item.code);
            return /* @__PURE__ */ jsxRuntime.jsxs(LegendRow, { justifyContent: "space-between", alignItems: "center", gap: 2, children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
                /* @__PURE__ */ jsxRuntime.jsx(ColorSwatch, { $color: meta.chartColor }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "neutral800", children: item.label })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: formatNumber(item.count) }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", style: { minWidth: 42, textAlign: "right" }, children: formatPercent(item.share, 0) })
              ] })
            ] }, item.code);
          }
        ) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { marginTop: 5, paddingTop: 4, style: { borderTop: `1px solid ${gridColor}` }, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 2, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral700", children: "Ready Stock vs Pre-Order" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              readyPct,
              "% / ",
              poPct,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(SplitBarTrack, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(SplitBarSegment, { $pct: readyPct, $color: "#328048" }),
            /* @__PURE__ */ jsxRuntime.jsx(SplitBarSegment, { $pct: poPct, $color: "#D9822F" })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", marginTop: 2, gap: 2, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              "Ready: ",
              /* @__PURE__ */ jsxRuntime.jsx("strong", { children: formatNumber(orderTypeSplit.readyStock?.orders || 0) }),
              " (",
              formatIDR(orderTypeSplit.readyStock?.revenue || 0, { compact: true }),
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              "PO: ",
              /* @__PURE__ */ jsxRuntime.jsx("strong", { children: formatNumber(orderTypeSplit.preOrder?.orders || 0) }),
              " (",
              formatIDR(orderTypeSplit.preOrder?.revenue || 0, { compact: true }),
              ")"
            ] })
          ] })
        ] }),
        totalPaidToShip > 0 && /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { marginTop: 4, paddingTop: 3, style: { borderTop: `1px solid ${gridColor}` }, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral700", children: "Paid Orders AWB Readiness" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              actionNeeded.paidWithAwb || 0,
              " / ",
              totalPaidToShip,
              " have AWB"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "7px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: awbReadyPct, $tone: awbReadyPct >= 80 ? "success" : "warning" }) })
        ] })
      ] }) })
    ] })
  ] });
};
const ListScroll = styled__default.default.div`
  max-height: 390px;
  overflow-y: auto;
  padding: 12px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
const ProductRow = styled__default.default.div`
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  background: ${({ theme }) => theme.colors.neutral100};
  transition: border-color 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
  }
`;
const SkuTag = styled__default.default.span`
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 1.05rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.neutral0};
  color: ${({ theme }) => theme.colors.neutral700};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
`;
const LedgerRow = styled__default.default(designSystem.Flex)`
  padding: 9px 0;
  border-bottom: 1px dashed ${({ theme }) => theme.colors.neutral200};

  &:last-child {
    border-bottom: none;
  }
`;
const TotalBanner = styled__default.default(designSystem.Flex)`
  padding: 12px 14px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.primary100};
  border: 1px solid ${({ theme }) => theme.colors.primary200};
  margin-top: 10px;
`;
const SecondaryBox = styled__default.default(designSystem.Box)`
  padding: 10px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;
const BreakdownItem = styled__default.default.div`
  padding: 9px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;
const HealthMiniStat = styled__default.default(designSystem.Box)`
  flex: 1;
  min-width: 110px;
  padding: 10px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;
const InsightsSection = ({ data, loading }) => {
  const navigate = reactRouterDom.useNavigate();
  const [breakdownTab, setBreakdownTab] = react.useState("payments");
  const summary = data?.summary || {};
  const topProducts = data?.topProducts || [];
  const paymentBreakdown = data?.paymentBreakdown || [];
  const shippingBreakdown = data?.shippingBreakdown || [];
  const cityBreakdown = data?.cityBreakdown || [];
  const promoBreakdown = data?.promoBreakdown || [];
  const inventory = data?.inventory || null;
  const customers = summary?.customers || {};
  const maxProductRevenue = topProducts.reduce((m, p) => Math.max(m, p.revenue || 0), 1);
  const renderBreakdownContent = () => {
    if (loading) {
      return /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "48px", $radius: "8px" }, i)) });
    }
    if (breakdownTab === "payments") {
      if (paymentBreakdown.length === 0) {
        return /* @__PURE__ */ jsxRuntime.jsx(EmptyStateBox, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "No paid payment method data in this period." }) });
      }
      return /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: paymentBreakdown.map((item, idx) => /* @__PURE__ */ jsxRuntime.jsxs(BreakdownItem, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 1, gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "semiBold", textColor: "neutral800", children: item.label }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: formatIDR(item.revenue, { compact: true }) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            formatNumber(item.orders),
            " orders"
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "primary600", children: formatPercent(item.share) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "5px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: item.share, $tone: "primary" }) })
      ] }, item.label || idx)) });
    }
    if (breakdownTab === "couriers") {
      if (shippingBreakdown.length === 0) {
        return /* @__PURE__ */ jsxRuntime.jsx(EmptyStateBox, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "No shipping courier data in this period." }) });
      }
      return /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: shippingBreakdown.map((item, idx) => /* @__PURE__ */ jsxRuntime.jsxs(BreakdownItem, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 1, gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
            /* @__PURE__ */ jsxRuntime.jsx(icons.PaperPlane, { width: 13, height: 13 }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "semiBold", textColor: "neutral800", children: item.service })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: [
            formatNumber(item.orders),
            " shipments"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            "Shipping cost: ",
            formatIDR(item.shippingCost, { compact: true })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "success600", children: formatPercent(item.share) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "5px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: item.share, $tone: "success" }) })
      ] }, item.service || idx)) });
    }
    if (breakdownTab === "regions") {
      if (cityBreakdown.length === 0) {
        return /* @__PURE__ */ jsxRuntime.jsx(EmptyStateBox, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "No destination region data in this period." }) });
      }
      return /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: cityBreakdown.map((item, idx) => /* @__PURE__ */ jsxRuntime.jsxs(BreakdownItem, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 1, gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { minWidth: 0 }, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 1, children: [
              /* @__PURE__ */ jsxRuntime.jsx(icons.PinMap, { width: 12, height: 12 }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "semiBold", textColor: "neutral800", ellipsis: true, children: item.city })
            ] }),
            item.province && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: item.province })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { textAlign: "right", flexShrink: 0 }, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: formatIDR(item.revenue, { compact: true }) }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              formatNumber(item.orders),
              " orders (",
              formatPercent(item.share, 0),
              ")"
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "5px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: item.share, $tone: "secondary" }) })
      ] }, `${item.city}-${idx}`)) });
    }
    if (promoBreakdown.length === 0) {
      return /* @__PURE__ */ jsxRuntime.jsx(EmptyStateBox, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "No promo codes redeemed on paid orders in this period." }) });
    }
    const maxUses = promoBreakdown.reduce((m, p) => Math.max(m, p.uses || 0), 1);
    return /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: promoBreakdown.map((item, idx) => /* @__PURE__ */ jsxRuntime.jsxs(BreakdownItem, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 1, gap: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(icons.Gift, { width: 13, height: 13 }),
          /* @__PURE__ */ jsxRuntime.jsx(SkuTag, { children: item.code })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: "warning", compact: true, children: [
          formatNumber(item.uses),
          "x used"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "danger600", children: [
          "Discount: -",
          formatIDR(item.totalDiscount, { compact: true })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral700", fontWeight: "semiBold", children: [
          "Rev: ",
          formatIDR(item.attributedRevenue, { compact: true })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "5px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: item.uses / maxUses * 100, $tone: "warning" }) })
    ] }, item.code || idx)) });
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(InsightsGrid, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "warning600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.Sparkle, { width: 17, height: 17 }) }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Top Selling Products" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Ranked by Paid & Shipped revenue" }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: "neutral", compact: true, children: [
            "Top ",
            topProducts.length
          ] })
        ] }),
        loading ? /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "64px", $radius: "8px" }, i)) }) : topProducts.length === 0 ? /* @__PURE__ */ jsxRuntime.jsx(EmptyStateBox, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "No product sales recorded in this period." }) }) : /* @__PURE__ */ jsxRuntime.jsx(ListScroll, { children: topProducts.map((item, idx) => /* @__PURE__ */ jsxRuntime.jsxs(ProductRow, { children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "flex-start", justifyContent: "space-between", gap: 3, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "flex-start", gap: 2, style: { minWidth: 0, flex: 1 }, children: [
              /* @__PURE__ */ jsxRuntime.jsx(RankBadge, { $rank: idx + 1, children: idx + 1 }),
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { minWidth: 0, flex: 1 }, children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.Typography,
                  {
                    variant: "omega",
                    fontWeight: "semiBold",
                    textColor: "neutral800",
                    ellipsis: true,
                    title: item.name,
                    children: item.name
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 1, wrap: "wrap", marginTop: 1, children: [
                  item.sku && item.sku !== "-" && /* @__PURE__ */ jsxRuntime.jsx(SkuTag, { children: item.sku }),
                  item.variant && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: item.variant }),
                  item.is_po && /* @__PURE__ */ jsxRuntime.jsx(StatusPill, { tone: "warning", compact: true, children: "PO" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { textAlign: "right", flexShrink: 0 }, children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: formatIDR(item.revenue, { compact: true }) }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "success700", fontWeight: "semiBold", children: [
                formatNumber(item.qty),
                " pcs"
              ] }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 2, children: /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "4px", children: /* @__PURE__ */ jsxRuntime.jsx(
            ProgressFill,
            {
              $pct: (item.revenue || 0) / maxProductRevenue * 100,
              $tone: idx === 0 ? "warning" : "primary"
            }
          ) }) })
        ] }, item.key || idx)) })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "success600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.Graph, { width: 17, height: 17 }) }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Financial Summary" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Revenue composition & funnel health" }) })
          ] })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 5, children: loading ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Flex, { direction: "column", alignItems: "stretch", gap: 3, children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "26px" }, i)) }) : /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsxs(LedgerRow, { justifyContent: "space-between", alignItems: "center", children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Gross Product Sales" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral800", children: formatIDR(summary.productSales || 0) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(LedgerRow, { justifyContent: "space-between", alignItems: "center", children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Shipping Fees Collected" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "neutral800", children: [
              "+",
              formatIDR(summary.shippingRevenue || 0)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(LedgerRow, { justifyContent: "space-between", alignItems: "center", children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Insurance & Admin Fees" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "neutral800", children: [
              "+",
              formatIDR(summary.insuranceAndFees || 0)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(LedgerRow, { justifyContent: "space-between", alignItems: "center", children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "danger600", children: "Promo & Voucher Discounts" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "danger600", children: [
              "-",
              formatIDR(summary.totalDiscount || 0)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(TotalBanner, { justifyContent: "space-between", alignItems: "center", children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "primary700", children: "Net Collected (Grand Total)" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "primary600", children: [
                "Paid ",
                formatIDR(summary.revenuePaidOnly || 0, { compact: true }),
                " • Shipped",
                " ",
                formatIDR(summary.revenueShippedOnly || 0, { compact: true })
              ] }) })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", textColor: "primary700", children: formatIDR(summary.revenue || 0) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, marginTop: 3, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(SecondaryBox, { style: { flex: 1 }, children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Pending Potential" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "bold", textColor: "warning700", children: formatIDR(summary.pendingRevenue || 0, { compact: true }) }) })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(SecondaryBox, { style: { flex: 1 }, children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Canceled / Expired" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "bold", textColor: "danger600", children: formatIDR(summary.lostRevenue || 0, { compact: true }) }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", alignItems: "stretch", gap: 3, marginTop: 4, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", marginBottom: 1, children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Payment Conversion Rate" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "success700", children: formatPercent(summary.conversionRate || 0) })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "6px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: summary.conversionRate || 0, $tone: "success" }) })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", marginBottom: 1, children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Fulfillment Rate (Shipped / Paid)" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "primary600", children: formatPercent(summary.fulfillmentRate || 0) })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "6px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: summary.fulfillmentRate || 0, $tone: "primary" }) })
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", marginBottom: 1, children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral700", children: "Drop-off Rate (Canceled + Expired)" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "danger600", children: formatPercent(summary.cancellationRate || 0) })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(ProgressTrack, { $height: "6px", children: /* @__PURE__ */ jsxRuntime.jsx(ProgressFill, { $pct: summary.cancellationRate || 0, $tone: "danger" }) })
            ] })
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "primary600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.PriceTag, { width: 17, height: 17 }) }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Channel Breakdown" })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(SegmentedGroup, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              SegmentedBtn,
              {
                type: "button",
                $active: breakdownTab === "payments",
                onClick: () => setBreakdownTab("payments"),
                children: "Payments"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              SegmentedBtn,
              {
                type: "button",
                $active: breakdownTab === "couriers",
                onClick: () => setBreakdownTab("couriers"),
                children: "Couriers"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              SegmentedBtn,
              {
                type: "button",
                $active: breakdownTab === "regions",
                onClick: () => setBreakdownTab("regions"),
                children: "Cities"
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsx(
              SegmentedBtn,
              {
                type: "button",
                $active: breakdownTab === "promos",
                onClick: () => setBreakdownTab("promos"),
                children: "Promos"
              }
            )
          ] })
        ] }),
        renderBreakdownContent()
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(HealthGrid, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(PanelCard, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 3, gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 3, children: [
            /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: "secondary", children: /* @__PURE__ */ jsxRuntime.jsx(icons.User, {}) }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Customer Insights" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Buyer retention & new registrations" }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: "secondary", compact: true, children: [
            formatPercent(customers.repeatRate || 0),
            " Repeat"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 3, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Unique Buyers" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: formatNumber(customers.uniqueBuyers || 0) }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Repeat Buyers" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", textColor: "success700", children: formatNumber(customers.repeatBuyers || 0) }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "New Signups" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "delta", fontWeight: "bold", textColor: "primary600", children: [
              "+",
              formatNumber(customers.newUsersInPeriod || 0)
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Total Users" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: formatNumber(customers.totalRegisteredUsers || 0) }) })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntime.jsx(PanelCard, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 3, gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 3, children: [
            /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: inventory?.outOfStockSkus > 0 ? "warning" : "success", children: /* @__PURE__ */ jsxRuntime.jsx(icons.Archive, {}) }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Live Inventory Health" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Current stock status across catalog SKUs" }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.Button,
            {
              variant: "tertiary",
              size: "S",
              endIcon: /* @__PURE__ */ jsxRuntime.jsx(icons.ArrowRight, {}),
              onClick: () => navigate("/plugins/strapi-5-plugin-import/stock"),
              children: "Manage Stock"
            }
          )
        ] }),
        inventory ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 3, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Products / SKUs" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: [
              formatNumber(inventory.totalProducts),
              " / ",
              formatNumber(inventory.totalSkus)
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Total Units" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", textColor: "success700", children: formatNumber(inventory.totalUnits) }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              "Low Stock (≤",
              inventory.lowStockThreshold,
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(
              designSystem.Typography,
              {
                variant: "delta",
                fontWeight: "bold",
                textColor: inventory.lowStockSkus > 0 ? "warning700" : "neutral700",
                children: formatNumber(inventory.lowStockSkus)
              }
            ) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(HealthMiniStat, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Out of Stock" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginTop: 1, children: /* @__PURE__ */ jsxRuntime.jsx(
              designSystem.Typography,
              {
                variant: "delta",
                fontWeight: "bold",
                textColor: inventory.outOfStockSkus > 0 ? "danger600" : "neutral700",
                children: formatNumber(inventory.outOfStockSkus)
              }
            ) })
          ] })
        ] }) : /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, paddingTop: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(icons.Store, { width: 16, height: 16 }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Inventory snapshot is currently unavailable." })
        ] })
      ] }) })
    ] })
  ] });
};
const TableWrap = styled__default.default.div`
  width: 100%;
  overflow-x: auto;
`;
const StyledTable = styled__default.default.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 920px;

  th {
    text-align: left;
    padding: 11px 16px;
    font-size: 1.1rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.neutral600};
    background: ${({ theme }) => theme.colors.neutral100};
    border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
    white-space: nowrap;
  }

  td {
    padding: 12px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
    vertical-align: middle;
  }

  tbody tr {
    transition: background 0.14s ease;
    cursor: pointer;

    &:hover {
      background: ${({ theme }) => theme.colors.neutral100};
    }

    &:last-child td {
      border-bottom: none;
    }
  }
`;
const MiniBadge = styled__default.default.span`
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 1.05rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.neutral150};
  color: ${({ theme }) => theme.colors.neutral700};
  white-space: nowrap;
`;
const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "0", label: "Pending" },
  { value: "1", label: "Paid" },
  { value: "2", label: "Shipped" },
  { value: "canceled_all", label: "Canceled" },
  { value: "4", label: "Expired" }
];
const RecentOrdersPanel = ({
  orders = [],
  loading = false,
  statusFilter = "all",
  onStatusFilterChange,
  searchQuery = "",
  onSearchQueryChange
}) => {
  const navigate = reactRouterDom.useNavigate();
  const openOrderDetail = (order) => {
    if (order?.documentId) {
      navigate(`/plugins/strapi-5-plugin-orders/${order.documentId}`);
    } else {
      navigate("/plugins/strapi-5-plugin-orders");
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsxs(PanelCard, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(PanelHeader, { justifyContent: "space-between", alignItems: "center", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "primary600", children: /* @__PURE__ */ jsxRuntime.jsx(icons.ShoppingCart, { width: 18, height: 18 }) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", fontWeight: "bold", children: "Recent Orders" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Latest transactions — click any row to inspect order details" }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { style: { width: 240 }, children: /* @__PURE__ */ jsxRuntime.jsx(
          designSystem.Searchbar,
          {
            name: "recent-orders-search",
            size: "S",
            value: searchQuery,
            onChange: (e) => onSearchQueryChange(e.target.value),
            onClear: () => onSearchQueryChange(""),
            clearLabel: "Clear search",
            placeholder: "Search order ID, name, AWB...",
            children: "Search recent orders"
          }
        ) }),
        /* @__PURE__ */ jsxRuntime.jsx(
          designSystem.Button,
          {
            variant: "secondary",
            size: "S",
            endIcon: /* @__PURE__ */ jsxRuntime.jsx(icons.ArrowRight, {}),
            onClick: () => navigate("/plugins/strapi-5-plugin-orders"),
            children: "All Orders"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(
      designSystem.Box,
      {
        paddingLeft: 5,
        paddingRight: 5,
        paddingTop: 3,
        paddingBottom: 3,
        style: { borderBottom: "1px solid rgba(142, 142, 169, 0.16)" },
        children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, wrap: "wrap", alignItems: "center", justifyContent: "space-between", children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Flex, { gap: 2, wrap: "wrap", children: STATUS_FILTER_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntime.jsx(
            PresetBtn,
            {
              type: "button",
              $active: statusFilter === opt.value,
              onClick: () => onStatusFilterChange(opt.value),
              children: opt.label
            },
            opt.value
          )) }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: [
            "Showing ",
            formatNumber(orders.length),
            " latest orders"
          ] })
        ] })
      }
    ),
    loading ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 5, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Flex, { direction: "column", alignItems: "stretch", gap: 3, children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "44px", $radius: "6px" }, i)) }) }) : orders.length === 0 ? /* @__PURE__ */ jsxRuntime.jsxs(EmptyStateBox, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "delta", textColor: "neutral600", children: "No matching orders found" }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: "Try clearing the search query or switching the status filter." })
    ] }) : /* @__PURE__ */ jsxRuntime.jsx(TableWrap, { children: /* @__PURE__ */ jsxRuntime.jsxs(StyledTable, { children: [
      /* @__PURE__ */ jsxRuntime.jsx("thead", { children: /* @__PURE__ */ jsxRuntime.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Order ID" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Customer" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Items" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Payment & Shipping" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { style: { textAlign: "right" }, children: "Total" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Status" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { children: "Created" }),
        /* @__PURE__ */ jsxRuntime.jsx("th", { style: { textAlign: "center" }, children: "View" })
      ] }) }),
      /* @__PURE__ */ jsxRuntime.jsx("tbody", { children: orders.map((order, idx) => {
        const statusMeta = getOrderStatusMeta(order.order_status);
        const extraItems = Math.max(0, (order.item_count || 0) - 1);
        return /* @__PURE__ */ jsxRuntime.jsxs("tr", { onClick: () => openOrderDetail(order), children: [
          /* @__PURE__ */ jsxRuntime.jsx("td", { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
            /* @__PURE__ */ jsxRuntime.jsx(CopyableCode, { value: order.order_id || "-", title: "Copy Order ID" }),
            order.is_po && /* @__PURE__ */ jsxRuntime.jsx(StatusPill, { tone: "warning", compact: true, children: "PO" })
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsx("td", { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { maxWidth: 200 }, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "semiBold", textColor: "neutral800", ellipsis: true, children: order.name || "-" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", ellipsis: true, children: order.email || order.city || "-" }) })
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsx("td", { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { maxWidth: 210 }, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "neutral800", ellipsis: true, children: order.first_item_name || "-" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
              formatNumber(order.total_qty || 0),
              " pcs",
              extraItems > 0 ? ` (+${extraItems} more SKU)` : ""
            ] }) })
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsx("td", { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", alignItems: "flex-start", gap: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 1, wrap: "wrap", children: [
              /* @__PURE__ */ jsxRuntime.jsx(MiniBadge, { children: order.payment_method || "Unspecified" }),
              order.shipping_service && order.shipping_service !== "-" && /* @__PURE__ */ jsxRuntime.jsx(MiniBadge, { children: order.shipping_service })
            ] }),
            order.airwaybill_no ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "success700", style: { fontSize: "1.1rem" }, children: [
              "AWB: ",
              order.airwaybill_no
            ] }) : order.order_status === 1 ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "warning700", style: { fontSize: "1.1rem" }, children: "Awaiting AWB" }) : null
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsxs("td", { style: { textAlign: "right", whiteSpace: "nowrap" }, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "omega", fontWeight: "bold", textColor: "neutral800", children: formatIDR(order.grand_total || 0) }),
            order.promo_code && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "warning700", style: { fontSize: "1.05rem" }, children: [
              "Promo: ",
              order.promo_code
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx("td", { children: /* @__PURE__ */ jsxRuntime.jsx(StatusPill, { tone: statusMeta.tone, dot: true, compact: true, children: statusMeta.label }) }),
          /* @__PURE__ */ jsxRuntime.jsxs("td", { style: { whiteSpace: "nowrap" }, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "semiBold", textColor: "neutral800", children: formatDateTime(order.createdAt, "DD MMM YYYY") }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: [
              formatDateTime(order.createdAt, "HH:mm"),
              " • ",
              formatRelativeTime(order.createdAt)
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx("td", { style: { textAlign: "center" }, onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.IconButton,
            {
              label: `View order ${order.order_id}`,
              variant: "ghost",
              onClick: () => openOrderDetail(order),
              children: /* @__PURE__ */ jsxRuntime.jsx(icons.Eye, {})
            }
          ) })
        ] }, order.documentId || order.order_id || idx);
      }) })
    ] }) })
  ] });
};
dayjs__default.default.extend(utc__default.default);
const API_BASE = "/api/strapi-5-plugin-dashboard";
const DATE_PRESETS = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7D" },
  { key: "14d", label: "14D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "this_month", label: "This Month" },
  { key: "last_month", label: "Last Month" }
];
const getPresetRange = (presetKey) => {
  const now = dayjs__default.default();
  switch (presetKey) {
    case "today":
      return {
        start: now.startOf("day").toDate(),
        end: now.endOf("day").toDate()
      };
    case "14d":
      return {
        start: now.subtract(13, "day").startOf("day").toDate(),
        end: now.endOf("day").toDate()
      };
    case "30d":
      return {
        start: now.subtract(29, "day").startOf("day").toDate(),
        end: now.endOf("day").toDate()
      };
    case "90d":
      return {
        start: now.subtract(89, "day").startOf("day").toDate(),
        end: now.endOf("day").toDate()
      };
    case "this_month":
      return {
        start: now.startOf("month").toDate(),
        end: now.endOf("day").toDate()
      };
    case "last_month": {
      const prev = now.subtract(1, "month");
      return {
        start: prev.startOf("month").toDate(),
        end: prev.endOf("month").toDate()
      };
    }
    case "7d":
    default:
      return {
        start: now.subtract(6, "day").startOf("day").toDate(),
        end: now.endOf("day").toDate()
      };
  }
};
const normalizeDate = (date) => {
  if (!date) return null;
  return dayjs__default.default(date).hour(12).minute(0).second(0).millisecond(0).toDate();
};
const toDateParam = (date) => dayjs__default.default(date).format("YYYY-MM-DD");
const getBrowserTzOffset = () => -(/* @__PURE__ */ new Date()).getTimezoneOffset();
const OpsRibbon = styled__default.default(designSystem.Flex)`
  width: 100%;
  padding: 10px 16px;
  border-radius: 9px;
  margin-bottom: 18px;
  background: ${({ theme }) => theme.colors.warning100};
  border: 1px solid ${({ theme }) => theme.colors.warning200};
`;
const OpsChipButton = styled__default.default.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.warning200};
  background: ${({ theme }) => theme.colors.neutral0};
  color: ${({ theme }) => theme.colors.neutral800};
  font-size: 1.15rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
    color: ${({ theme }) => theme.colors.primary600};
  }
`;
const HomePage = () => {
  const navigate = reactRouterDom.useNavigate();
  const initialRange = react.useMemo(() => getPresetRange("7d"), []);
  const [activePreset, setActivePreset] = react.useState("7d");
  const [startDate, setStartDate] = react.useState(initialRange.start);
  const [endDate, setEndDate] = react.useState(initialRange.end);
  const [orderType, setOrderType] = react.useState("all");
  const [exportStatus, setExportStatus] = react.useState("all");
  const [analytics, setAnalytics] = react.useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = react.useState(true);
  const [analyticsError, setAnalyticsError] = react.useState(null);
  const [recentOrders, setRecentOrders] = react.useState([]);
  const [loadingOrders, setLoadingOrders] = react.useState(true);
  const [recentStatusFilter, setRecentStatusFilter] = react.useState("all");
  const [recentSearch, setRecentSearch] = react.useState("");
  const [debouncedSearch, setDebouncedSearch] = react.useState("");
  const [exporting, setExporting] = react.useState(false);
  const [feedback, setFeedback] = react.useState(null);
  const recentOrdersRef = react.useRef(null);
  const analyticsRequestId = react.useRef(0);
  const ordersRequestId = react.useRef(0);
  react.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(recentSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [recentSearch]);
  const fetchAnalytics = react.useCallback(async (start, end, type) => {
    if (!start || !end) return;
    const reqId = ++analyticsRequestId.current;
    setLoadingAnalytics(true);
    setAnalyticsError(null);
    try {
      const params = new URLSearchParams({
        start: toDateParam(start),
        end: toDateParam(end),
        orderType: type || "all",
        tzOffset: String(getBrowserTzOffset())
      });
      const response = await fetch(`${API_BASE}/chart?${params.toString()}`);
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.message || `Request failed (${response.status})`);
      }
      const json = await response.json();
      if (reqId === analyticsRequestId.current) {
        setAnalytics(json);
      }
    } catch (error) {
      if (reqId === analyticsRequestId.current) {
        setAnalyticsError(error.message || "Failed to load dashboard analytics");
      }
    } finally {
      if (reqId === analyticsRequestId.current) {
        setLoadingAnalytics(false);
      }
    }
  }, []);
  const fetchRecentOrders = react.useCallback(async (statusVal, queryVal, typeVal) => {
    const reqId = ++ordersRequestId.current;
    setLoadingOrders(true);
    try {
      const params = new URLSearchParams({
        limit: "15",
        status: statusVal || "all",
        orderType: typeVal || "all"
      });
      if (queryVal) params.set("q", queryVal);
      const response = await fetch(`${API_BASE}/orders?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Orders request failed (${response.status})`);
      }
      const result = await response.json();
      if (reqId === ordersRequestId.current) {
        setRecentOrders(Array.isArray(result) ? result : []);
      }
    } catch (error) {
      console.error("Error fetching recent orders:", error);
      if (reqId === ordersRequestId.current) {
        setRecentOrders([]);
      }
    } finally {
      if (reqId === ordersRequestId.current) {
        setLoadingOrders(false);
      }
    }
  }, []);
  react.useEffect(() => {
    fetchAnalytics(initialRange.start, initialRange.end, "all");
  }, [fetchAnalytics, initialRange]);
  react.useEffect(() => {
    fetchRecentOrders(recentStatusFilter, debouncedSearch, orderType);
  }, [fetchRecentOrders, recentStatusFilter, debouncedSearch, orderType]);
  const handleSelectPreset = (presetKey) => {
    const range = getPresetRange(presetKey);
    setActivePreset(presetKey);
    setStartDate(range.start);
    setEndDate(range.end);
    fetchAnalytics(range.start, range.end, orderType);
  };
  const handleStartChange = (value) => {
    setActivePreset("custom");
    setStartDate(value ? normalizeDate(value) : null);
  };
  const handleEndChange = (value) => {
    setActivePreset("custom");
    setEndDate(value ? normalizeDate(value) : null);
  };
  const handleOrderTypeChange = (nextType) => {
    setOrderType(nextType);
    fetchAnalytics(startDate, endDate, nextType);
  };
  const handleApply = () => {
    if (!startDate || !endDate) {
      setFeedback({
        variant: "danger",
        title: "Invalid Date Range",
        message: "Please select both start date and end date before applying."
      });
      return;
    }
    fetchAnalytics(startDate, endDate, orderType);
  };
  const handleRefreshAll = () => {
    fetchAnalytics(startDate, endDate, orderType);
    fetchRecentOrders(recentStatusFilter, debouncedSearch, orderType);
  };
  const handleExport = react.useCallback(async () => {
    if (!startDate || !endDate) {
      setFeedback({
        variant: "danger",
        title: "Date Range Required",
        message: "Please select both start and end dates before exporting."
      });
      return;
    }
    setExporting(true);
    setFeedback(null);
    try {
      const response = await fetch(`${API_BASE}/export-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: toDateParam(startDate),
          end: toDateParam(endDate),
          status: exportStatus,
          orderType,
          tzOffset: getBrowserTzOffset()
        })
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Export failed (${response.status})`);
      }
      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const fallbackName = `orders_${dayjs__default.default(startDate).format("YYYYMMDD")}-${dayjs__default.default(endDate).format("YYYYMMDD")}.xlsx`;
      const filename = match?.[1] || fallbackName;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setFeedback({
        variant: "success",
        title: "Export Completed",
        message: `Downloaded ${filename}`
      });
    } catch (error) {
      setFeedback({
        variant: "danger",
        title: "Export Failed",
        message: error.message || "Unable to export orders."
      });
    } finally {
      setExporting(false);
    }
  }, [startDate, endDate, exportStatus, orderType]);
  const jumpToRecentStatus = (statusVal) => {
    setRecentStatusFilter((prev) => prev === statusVal ? "all" : statusVal);
    recentOrdersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const summary = analytics?.summary || {};
  const comparison = analytics?.comparison || {};
  const statusBreakdown = analytics?.statusBreakdown || [];
  const actionNeeded = summary?.actionNeeded || {};
  const inventory = analytics?.inventory || null;
  const statusMap = react.useMemo(() => {
    const map = {};
    for (const item of statusBreakdown) {
      map[item.key] = item;
    }
    return map;
  }, [statusBreakdown]);
  const canceledCombined = react.useMemo(() => {
    const c1 = statusMap.canceled || { count: 0, revenue: 0 };
    const c2 = statusMap.canceled_admin || { count: 0, revenue: 0 };
    const count = (c1.count || 0) + (c2.count || 0);
    const revenue = (c1.revenue || 0) + (c2.revenue || 0);
    const total = summary.totalOrders || 0;
    return {
      count,
      revenue,
      share: total > 0 ? Number((count / total * 100).toFixed(1)) : 0,
      adminCount: c2.count || 0
    };
  }, [statusMap, summary.totalOrders]);
  const statusTiles = [
    {
      key: "pending",
      filterValue: "0",
      label: "Pending",
      tone: "warning",
      count: statusMap.pending?.count || 0,
      share: statusMap.pending?.share || 0,
      revenue: statusMap.pending?.revenue || 0
    },
    {
      key: "paid",
      filterValue: "1",
      label: "Paid",
      tone: "success",
      count: statusMap.paid?.count || 0,
      share: statusMap.paid?.share || 0,
      revenue: statusMap.paid?.revenue || 0
    },
    {
      key: "shipped",
      filterValue: "2",
      label: "Shipped",
      tone: "primary",
      count: statusMap.shipped?.count || 0,
      share: statusMap.shipped?.share || 0,
      revenue: statusMap.shipped?.revenue || 0
    },
    {
      key: "canceled",
      filterValue: "canceled_all",
      label: "Canceled",
      tone: "danger",
      count: canceledCombined.count,
      share: canceledCombined.share,
      revenue: canceledCombined.revenue,
      hint: canceledCombined.adminCount > 0 ? `${canceledCombined.adminCount} by admin` : null
    },
    {
      key: "expired",
      filterValue: "4",
      label: "Expired",
      tone: "neutral",
      count: statusMap.expired?.count || 0,
      share: statusMap.expired?.share || 0,
      revenue: statusMap.expired?.revenue || 0
    }
  ];
  const actionQueueCount = actionNeeded.toShip || 0;
  const showOpsRibbon = !loadingAnalytics && (actionQueueCount > 0 || inventory && inventory.outOfStockSkus > 0);
  const rangeDisplay = startDate && endDate ? `${dayjs__default.default(startDate).format("DD MMM YYYY")} – ${dayjs__default.default(endDate).format("DD MMM YYYY")}` : "Select range";
  return /* @__PURE__ */ jsxRuntime.jsx(designSystem.Main, { children: /* @__PURE__ */ jsxRuntime.jsxs(DashboardContainer, { children: [
    /* @__PURE__ */ jsxRuntime.jsx(HeaderDivider, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 4, wrap: "wrap", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 3, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "alpha", as: "h1", children: "Dashboard" }),
          /* @__PURE__ */ jsxRuntime.jsx(LiveBadge, { label: "ANALYTICS" })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", marginTop: 1, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            "Period: ",
            /* @__PURE__ */ jsxRuntime.jsx("strong", { children: rangeDisplay })
          ] }),
          comparison?.previousRange?.label && /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: [
            "• Compared vs ",
            comparison.previousRange.label
          ] }),
          analytics?.meta?.syncedAt && /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral500", children: [
            "• Updated ",
            formatDateTime(analytics.meta.syncedAt, "HH:mm:ss")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          designSystem.Button,
          {
            variant: "tertiary",
            size: "S",
            startIcon: /* @__PURE__ */ jsxRuntime.jsx(icons.ArrowClockwise, {}),
            onClick: handleRefreshAll,
            loading: loadingAnalytics,
            children: "Refresh"
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsx(
          designSystem.Button,
          {
            variant: "secondary",
            size: "S",
            onClick: () => navigate("/plugins/strapi-5-plugin-orders"),
            children: "Open Orders"
          }
        )
      ] })
    ] }) }),
    feedback && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginBottom: 4, children: /* @__PURE__ */ jsxRuntime.jsx(
      designSystem.Alert,
      {
        closeLabel: "Close",
        title: feedback.title,
        variant: feedback.variant,
        onClose: () => setFeedback(null),
        children: feedback.message
      }
    ) }),
    analyticsError && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { marginBottom: 4, children: /* @__PURE__ */ jsxRuntime.jsx(
      designSystem.Alert,
      {
        closeLabel: "Close",
        title: "Analytics Error",
        variant: "danger",
        onClose: () => setAnalyticsError(null),
        children: analyticsError
      }
    ) }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarCard, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", alignItems: "stretch", gap: 3, style: { width: "100%" }, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(
        designSystem.Flex,
        {
          justifyContent: "space-between",
          alignItems: "center",
          gap: 3,
          wrap: "wrap",
          style: { width: "100%" },
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "Quick Range:" }),
              DATE_PRESETS.map((preset) => /* @__PURE__ */ jsxRuntime.jsx(
                PresetBtn,
                {
                  type: "button",
                  $active: activePreset === preset.key,
                  onClick: () => handleSelectPreset(preset.key),
                  children: preset.label
                },
                preset.key
              ))
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "Type:" }),
              /* @__PURE__ */ jsxRuntime.jsxs(SegmentedGroup, { children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  SegmentedBtn,
                  {
                    type: "button",
                    $active: orderType === "all",
                    onClick: () => handleOrderTypeChange("all"),
                    children: "All Orders"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx(
                  SegmentedBtn,
                  {
                    type: "button",
                    $active: orderType === "ready",
                    onClick: () => handleOrderTypeChange("ready"),
                    children: "Ready Stock"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx(
                  SegmentedBtn,
                  {
                    type: "button",
                    $active: orderType === "po",
                    onClick: () => handleOrderTypeChange("po"),
                    children: "Pre-Order"
                  }
                )
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsxs(
        designSystem.Flex,
        {
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 3,
          wrap: "wrap",
          paddingTop: 3,
          style: { width: "100%", borderTop: "1px solid rgba(142, 142, 169, 0.16)" },
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "flex-end", gap: 3, wrap: "wrap", children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { minWidth: 168 }, children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.Typography,
                  {
                    variant: "pi",
                    fontWeight: "bold",
                    textColor: "neutral600",
                    style: { display: "block", marginBottom: 4 },
                    children: "Start Date"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.DatePicker,
                  {
                    id: "dashboard_start_date",
                    size: "S",
                    value: startDate,
                    onChange: handleStartChange,
                    "aria-label": "Start Date"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { minWidth: 168 }, children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.Typography,
                  {
                    variant: "pi",
                    fontWeight: "bold",
                    textColor: "neutral600",
                    style: { display: "block", marginBottom: 4 },
                    children: "End Date"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.DatePicker,
                  {
                    id: "dashboard_end_date",
                    size: "S",
                    value: endDate,
                    onChange: handleEndChange,
                    "aria-label": "End Date"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(
                designSystem.Button,
                {
                  size: "S",
                  onClick: handleApply,
                  loading: loadingAnalytics,
                  disabled: !startDate || !endDate,
                  children: "Apply Range"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "flex-end", gap: 2, wrap: "wrap", children: [
              /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { style: { minWidth: 185 }, children: [
                /* @__PURE__ */ jsxRuntime.jsx(
                  designSystem.Typography,
                  {
                    variant: "pi",
                    fontWeight: "bold",
                    textColor: "neutral600",
                    style: { display: "block", marginBottom: 4 },
                    children: "Export Status Filter"
                  }
                ),
                /* @__PURE__ */ jsxRuntime.jsxs(
                  designSystem.SingleSelect,
                  {
                    size: "S",
                    value: exportStatus,
                    onChange: setExportStatus,
                    "aria-label": "Filter Status Export",
                    children: [
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "all", children: "All Statuses" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "0", children: "Pending" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "1", children: "Paid" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "2", children: "Shipped" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "3", children: "Canceled" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "4", children: "Expired" }),
                      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "5", children: "Canceled Admin" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(
                designSystem.Button,
                {
                  size: "S",
                  variant: "secondary",
                  startIcon: /* @__PURE__ */ jsxRuntime.jsx(icons.FileXls, {}),
                  onClick: handleExport,
                  loading: exporting,
                  children: "Export Excel"
                }
              )
            ] })
          ]
        }
      )
    ] }) }),
    showOpsRibbon && /* @__PURE__ */ jsxRuntime.jsxs(OpsRibbon, { justifyContent: "space-between", alignItems: "center", gap: 3, wrap: "wrap", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { color: "warning700", children: /* @__PURE__ */ jsxRuntime.jsx(icons.WarningCircle, { width: 16, height: 16 }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "warning700", children: "Needs Attention:" })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { alignItems: "center", gap: 2, wrap: "wrap", children: [
        (actionNeeded.toShip || 0) > 0 && /* @__PURE__ */ jsxRuntime.jsxs(OpsChipButton, { type: "button", onClick: () => jumpToRecentStatus("1"), children: [
          /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
            formatNumber(actionNeeded.toShip),
            " Paid awaiting shipment"
          ] }),
          actionNeeded.paidWithoutAwb > 0 && /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: "warning", compact: true, children: [
            actionNeeded.paidWithoutAwb,
            " no AWB"
          ] })
        ] }),
        inventory?.outOfStockSkus > 0 && /* @__PURE__ */ jsxRuntime.jsx(
          OpsChipButton,
          {
            type: "button",
            onClick: () => navigate("/plugins/strapi-5-plugin-import/stock"),
            children: /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
              formatNumber(inventory.outOfStockSkus),
              " SKUs out of stock"
            ] })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(KpiGrid, { children: [
      /* @__PURE__ */ jsxRuntime.jsxs(KpiCardShell, { $tone: "primary", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "TOTAL REVENUE" }),
          /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: "primary", children: /* @__PURE__ */ jsxRuntime.jsx(icons.TrendUp, {}) })
        ] }),
        loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "32px", $width: "80%" }) : /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { children: /* @__PURE__ */ jsxRuntime.jsx(
          KpiValueText,
          {
            variant: "alpha",
            textColor: "neutral900",
            title: formatIDR(summary.revenue || 0),
            children: formatIDR(summary.revenue || 0, {
              compact: (summary.revenue || 0) >= 1e9
            })
          }
        ) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsx(DeltaBadge, { delta: comparison.revenue }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: "Paid & Shipped" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(KpiCardShell, { $tone: "success", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "TOTAL ORDERS" }),
          /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: "success", children: /* @__PURE__ */ jsxRuntime.jsx(icons.ShoppingCart, {}) })
        ] }),
        loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "32px", $width: "55%" }) : /* @__PURE__ */ jsxRuntime.jsx(KpiValueText, { variant: "alpha", textColor: "neutral900", children: formatNumber(summary.totalOrders || 0) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsx(DeltaBadge, { delta: comparison.orders }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            formatNumber(summary.successfulOrders || 0),
            " paid (",
            formatPercent(summary.conversionRate || 0),
            ")"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(KpiCardShell, { $tone: "secondary", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "AVG ORDER VALUE" }),
          /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: "secondary", children: /* @__PURE__ */ jsxRuntime.jsx(icons.PriceTag, {}) })
        ] }),
        loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "32px", $width: "70%" }) : /* @__PURE__ */ jsxRuntime.jsx(KpiValueText, { variant: "alpha", textColor: "neutral900", children: formatIDR(summary.aov || 0) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsx(DeltaBadge, { delta: comparison.aov }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            summary.avgItemsPerOrder || 0,
            " items / order"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(KpiCardShell, { $tone: "alternative", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "ITEMS SOLD" }),
          /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: "alternative", children: /* @__PURE__ */ jsxRuntime.jsx(icons.Stack, {}) })
        ] }),
        loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "32px", $width: "55%" }) : /* @__PURE__ */ jsxRuntime.jsx(KpiValueText, { variant: "alpha", textColor: "neutral900", children: formatNumber(summary.itemsSold || 0) }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsx(DeltaBadge, { delta: comparison.itemsSold }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            "Ready ",
            formatNumber(summary.orderTypeSplit?.readyStock?.items || 0),
            " • PO",
            " ",
            formatNumber(summary.orderTypeSplit?.preOrder?.items || 0)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(KpiCardShell, { $tone: actionQueueCount > 0 ? "warning" : "success", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "flex-start", gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", fontWeight: "bold", textColor: "neutral600", children: "ACTION QUEUE" }),
          /* @__PURE__ */ jsxRuntime.jsx(ToneIconBox, { $tone: actionQueueCount > 0 ? "warning" : "success", children: /* @__PURE__ */ jsxRuntime.jsx(icons.WarningCircle, {}) })
        ] }),
        loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "32px", $width: "50%" }) : /* @__PURE__ */ jsxRuntime.jsx(
          KpiValueText,
          {
            variant: "alpha",
            textColor: actionQueueCount > 0 ? "warning700" : "success700",
            children: formatNumber(actionQueueCount)
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 2, wrap: "wrap", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(StatusPill, { tone: actionQueueCount > 0 ? "warning" : "success", compact: true, children: [
            actionNeeded.toShip || 0,
            " to ship"
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "pi", textColor: "neutral600", children: [
            actionNeeded.paidUnprinted || 0,
            " unprinted"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(StatusStripGrid, { children: statusTiles.map((tile) => {
      const isActive = recentStatusFilter === tile.filterValue;
      return /* @__PURE__ */ jsxRuntime.jsxs(
        StatusTileButton,
        {
          type: "button",
          $active: isActive,
          $tone: tile.tone,
          onClick: () => jumpToRecentStatus(tile.filterValue),
          title: `Click to filter Recent Orders by ${tile.label}`,
          children: [
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 1, children: [
              /* @__PURE__ */ jsxRuntime.jsx(StatusPill, { tone: tile.tone, dot: true, compact: true, children: tile.label }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral500", fontWeight: "semiBold", children: formatPercent(tile.share, 0) })
            ] }),
            loadingAnalytics ? /* @__PURE__ */ jsxRuntime.jsx(SkeletonBlock, { $height: "26px", $width: "50%" }) : /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "baseline", gap: 2, marginTop: 1, children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", fontWeight: "bold", textColor: "neutral900", children: formatNumber(tile.count) }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "neutral600", fontWeight: "semiBold", children: formatIDR(tile.revenue, { compact: true }) })
            ] }),
            tile.hint && /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "pi", textColor: "danger600", style: { fontSize: "1.05rem" }, children: tile.hint })
          ]
        },
        tile.key
      );
    }) }),
    /* @__PURE__ */ jsxRuntime.jsx(AnalyticsCharts, { data: analytics, loading: loadingAnalytics }),
    /* @__PURE__ */ jsxRuntime.jsx(InsightsSection, { data: analytics, loading: loadingAnalytics }),
    /* @__PURE__ */ jsxRuntime.jsx("div", { ref: recentOrdersRef, children: /* @__PURE__ */ jsxRuntime.jsx(
      RecentOrdersPanel,
      {
        orders: recentOrders,
        loading: loadingOrders,
        statusFilter: recentStatusFilter,
        onStatusFilterChange: setRecentStatusFilter,
        searchQuery: recentSearch,
        onSearchQueryChange: setRecentSearch
      }
    ) })
  ] }) });
};
const App = () => {
  return /* @__PURE__ */ jsxRuntime.jsxs(reactRouterDom.Routes, { children: [
    /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.Route, { index: true, element: /* @__PURE__ */ jsxRuntime.jsx(HomePage, {}) }),
    /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.Route, { path: "*", element: /* @__PURE__ */ jsxRuntime.jsx(admin.Page.Error, {}) })
  ] });
};
exports.App = App;
//# sourceMappingURL=App-CLEVAG0h.js.map
