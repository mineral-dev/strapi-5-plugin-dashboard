import dayjs from 'dayjs';

export const ORDER_STATUS_META = {
  0: {
    code: 0,
    key: 'pending',
    label: 'Pending',
    fullLabel: 'Pending Payment',
    tone: 'warning',
    chartColor: '#D9822F',
  },
  1: {
    code: 1,
    key: 'paid',
    label: 'Paid',
    fullLabel: 'Paid (Ready to Ship)',
    tone: 'success',
    chartColor: '#328048',
  },
  2: {
    code: 2,
    key: 'shipped',
    label: 'Shipped',
    fullLabel: 'Shipped',
    tone: 'primary',
    chartColor: '#4945FF',
  },
  3: {
    code: 3,
    key: 'canceled',
    label: 'Canceled',
    fullLabel: 'Canceled',
    tone: 'danger',
    chartColor: '#D02B20',
  },
  4: {
    code: 4,
    key: 'expired',
    label: 'Expired',
    fullLabel: 'Expired',
    tone: 'neutral',
    chartColor: '#8E8EA9',
  },
  5: {
    code: 5,
    key: 'canceled_admin',
    label: 'Canceled Admin',
    fullLabel: 'Canceled by Admin',
    tone: 'danger',
    chartColor: '#B72B1A',
  },
  999: {
    code: 999,
    key: 'verification',
    label: 'Need Verification',
    fullLabel: 'Need Verification',
    tone: 'alternative',
    chartColor: '#9736E8',
  },
};

export const getOrderStatusMeta = (statusCode) => {
  const num = Number(statusCode ?? 0);
  return (
    ORDER_STATUS_META[num] || {
      code: num,
      key: 'unknown',
      label: `Status ${num}`,
      fullLabel: `Status ${num}`,
      tone: 'neutral',
      chartColor: '#8E8EA9',
    }
  );
};

export const formatNumber = (value = 0) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('id-ID').format(Math.round(num));
};

export const formatIDR = (value = 0, { compact = false, showDecimals = false } = {}) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return 'Rp 0';

  if (compact) {
    const abs = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    if (abs >= 1_000_000_000) {
      return `${sign}Rp ${(abs / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 1 : 2).replace('.', ',')} M`;
    }
    if (abs >= 1_000_000) {
      return `${sign}Rp ${(abs / 1_000_000).toFixed(abs >= 100_000_000 ? 0 : 1).replace('.', ',')} jt`;
    }
    if (abs >= 1_000) {
      return `${sign}Rp ${(abs / 1_000).toFixed(0)} rb`;
    }
    return `${sign}Rp ${formatNumber(abs)}`;
  }

  return `Rp ${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num)}`;
};

export const formatPercent = (value = 0, decimals = 1) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0%';
  return `${num.toFixed(decimals)}%`;
};

export const formatDateTime = (value, pattern = 'DD MMM YYYY, HH:mm') => {
  if (!value) return '-';
  const d = dayjs(value);
  return d.isValid() ? d.format(pattern) : '-';
};

export const formatRelativeTime = (value) => {
  if (!value) return '';
  const d = dayjs(value);
  if (!d.isValid()) return '';
  const diffMin = dayjs().diff(d, 'minute');
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return d.format('DD MMM YYYY');
};

export const copyToClipboard = async (text) => {
  if (!text) return false;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(text));
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = String(text);
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
};
