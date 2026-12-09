import {
  Alert,
  Box,
  Button,
  DatePicker,
  Flex,
  Main,
  SingleSelect,
  SingleSelectOption,
  Typography,
} from '@strapi/design-system';
import {
  ArrowClockwise,
  FileXls,
  PriceTag,
  ShoppingCart,
  Stack,
  TrendUp,
  WarningCircle,
} from '@strapi/icons';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AnalyticsCharts } from '../components/AnalyticsCharts';
import {
  DashboardContainer,
  DeltaBadge,
  HeaderDivider,
  KpiCardShell,
  KpiGrid,
  KpiValueText,
  LiveBadge,
  PresetBtn,
  SegmentedBtn,
  SegmentedGroup,
  SkeletonBlock,
  StatusPill,
  StatusStripGrid,
  StatusTileButton,
  ToneIconBox,
  ToolbarCard,
} from '../components/DashboardPrimitives';
import { InsightsSection } from '../components/InsightsSection';
import { RecentOrdersPanel } from '../components/RecentOrdersPanel';
import {
  formatDateTime,
  formatIDR,
  formatNumber,
  formatPercent,
} from '../utils/format';

dayjs.extend(utc);

const API_BASE = '/api/strapi-5-plugin-dashboard';

const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7D' },
  { key: '14d', label: '14D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
];

const getPresetRange = (presetKey) => {
  const now = dayjs();
  switch (presetKey) {
    case 'today':
      return {
        start: now.startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
    case '14d':
      return {
        start: now.subtract(13, 'day').startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
    case '30d':
      return {
        start: now.subtract(29, 'day').startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
    case '90d':
      return {
        start: now.subtract(89, 'day').startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
    case 'this_month':
      return {
        start: now.startOf('month').toDate(),
        end: now.endOf('day').toDate(),
      };
    case 'last_month': {
      const prev = now.subtract(1, 'month');
      return {
        start: prev.startOf('month').toDate(),
        end: prev.endOf('month').toDate(),
      };
    }
    case '7d':
    default:
      return {
        start: now.subtract(6, 'day').startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
  }
};

const normalizeDate = (date) => {
  if (!date) return null;
  return dayjs(date).hour(12).minute(0).second(0).millisecond(0).toDate();
};

const toDateParam = (date) => dayjs(date).format('YYYY-MM-DD');
const getBrowserTzOffset = () => -new Date().getTimezoneOffset();

const OpsRibbon = styled(Flex)`
  width: 100%;
  padding: 10px 16px;
  border-radius: 9px;
  margin-bottom: 18px;
  background: ${({ theme }) => theme.colors.warning100};
  border: 1px solid ${({ theme }) => theme.colors.warning200};
`;

const OpsChipButton = styled.button`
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
  const navigate = useNavigate();
  const initialRange = useMemo(() => getPresetRange('7d'), []);

  // Filter state
  const [activePreset, setActivePreset] = useState('7d');
  const [startDate, setStartDate] = useState(initialRange.start);
  const [endDate, setEndDate] = useState(initialRange.end);
  const [orderType, setOrderType] = useState('all');
  const [exportStatus, setExportStatus] = useState('all');

  // Data state
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);

  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [recentStatusFilter, setRecentStatusFilter] = useState('all');
  const [recentSearch, setRecentSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Export & feedback state
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const recentOrdersRef = useRef(null);
  const analyticsRequestId = useRef(0);
  const ordersRequestId = useRef(0);

  // Debounce search input for recent orders
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(recentSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [recentSearch]);

  const fetchAnalytics = useCallback(async (start, end, type) => {
    if (!start || !end) return;
    const reqId = ++analyticsRequestId.current;
    setLoadingAnalytics(true);
    setAnalyticsError(null);

    try {
      const params = new URLSearchParams({
        start: toDateParam(start),
        end: toDateParam(end),
        orderType: type || 'all',
        tzOffset: String(getBrowserTzOffset()),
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
        setAnalyticsError(error.message || 'Failed to load dashboard analytics');
      }
    } finally {
      if (reqId === analyticsRequestId.current) {
        setLoadingAnalytics(false);
      }
    }
  }, []);

  const fetchRecentOrders = useCallback(async (statusVal, queryVal, typeVal) => {
    const reqId = ++ordersRequestId.current;
    setLoadingOrders(true);
    try {
      const params = new URLSearchParams({
        limit: '15',
        status: statusVal || 'all',
        orderType: typeVal || 'all',
      });
      if (queryVal) params.set('q', queryVal);

      const response = await fetch(`${API_BASE}/orders?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Orders request failed (${response.status})`);
      }
      const result = await response.json();
      if (reqId === ordersRequestId.current) {
        setRecentOrders(Array.isArray(result) ? result : []);
      }
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      if (reqId === ordersRequestId.current) {
        setRecentOrders([]);
      }
    } finally {
      if (reqId === ordersRequestId.current) {
        setLoadingOrders(false);
      }
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchAnalytics(initialRange.start, initialRange.end, 'all');
  }, [fetchAnalytics, initialRange]);

  // Refetch recent orders whenever its filters or global orderType change
  useEffect(() => {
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
    setActivePreset('custom');
    setStartDate(value ? normalizeDate(value) : null);
  };

  const handleEndChange = (value) => {
    setActivePreset('custom');
    setEndDate(value ? normalizeDate(value) : null);
  };

  const handleOrderTypeChange = (nextType) => {
    setOrderType(nextType);
    fetchAnalytics(startDate, endDate, nextType);
  };

  const handleApply = () => {
    if (!startDate || !endDate) {
      setFeedback({
        variant: 'danger',
        title: 'Invalid Date Range',
        message: 'Please select both start date and end date before applying.',
      });
      return;
    }
    fetchAnalytics(startDate, endDate, orderType);
  };

  const handleRefreshAll = () => {
    fetchAnalytics(startDate, endDate, orderType);
    fetchRecentOrders(recentStatusFilter, debouncedSearch, orderType);
  };

  const handleExport = useCallback(async () => {
    if (!startDate || !endDate) {
      setFeedback({
        variant: 'danger',
        title: 'Date Range Required',
        message: 'Please select both start and end dates before exporting.',
      });
      return;
    }

    setExporting(true);
    setFeedback(null);

    try {
      const response = await fetch(`${API_BASE}/export-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start: toDateParam(startDate),
          end: toDateParam(endDate),
          status: exportStatus,
          orderType,
          tzOffset: getBrowserTzOffset(),
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Export failed (${response.status})`);
      }

      const blob = await response.blob();
      const disposition = response.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const fallbackName = `orders_${dayjs(startDate).format('YYYYMMDD')}-${dayjs(endDate).format('YYYYMMDD')}.xlsx`;
      const filename = match?.[1] || fallbackName;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setFeedback({
        variant: 'success',
        title: 'Export Completed',
        message: `Downloaded ${filename}`,
      });
    } catch (error) {
      setFeedback({
        variant: 'danger',
        title: 'Export Failed',
        message: error.message || 'Unable to export orders.',
      });
    } finally {
      setExporting(false);
    }
  }, [startDate, endDate, exportStatus, orderType]);

  const jumpToRecentStatus = (statusVal) => {
    setRecentStatusFilter((prev) => (prev === statusVal ? 'all' : statusVal));
    recentOrdersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const summary = analytics?.summary || {};
  const comparison = analytics?.comparison || {};
  const statusBreakdown = analytics?.statusBreakdown || [];
  const actionNeeded = summary?.actionNeeded || {};
  const inventory = analytics?.inventory || null;

  const statusMap = useMemo(() => {
    const map = {};
    for (const item of statusBreakdown) {
      map[item.key] = item;
    }
    return map;
  }, [statusBreakdown]);

  const canceledCombined = useMemo(() => {
    const c1 = statusMap.canceled || { count: 0, revenue: 0, share: 0 };
    const c2 = statusMap.canceled_admin || { count: 0, revenue: 0, share: 0 };
    const count = (c1.count || 0) + (c2.count || 0);
    const revenue = (c1.revenue || 0) + (c2.revenue || 0);
    const total = summary.totalOrders || 0;
    return {
      count,
      revenue,
      share: total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0,
      adminCount: c2.count || 0,
    };
  }, [statusMap, summary.totalOrders]);

  const statusTiles = [
    {
      key: 'pending',
      filterValue: '0',
      label: 'Pending',
      tone: 'warning',
      count: statusMap.pending?.count || 0,
      share: statusMap.pending?.share || 0,
      revenue: statusMap.pending?.revenue || 0,
    },
    {
      key: 'paid',
      filterValue: '1',
      label: 'Paid',
      tone: 'success',
      count: statusMap.paid?.count || 0,
      share: statusMap.paid?.share || 0,
      revenue: statusMap.paid?.revenue || 0,
    },
    {
      key: 'shipped',
      filterValue: '2',
      label: 'Shipped',
      tone: 'primary',
      count: statusMap.shipped?.count || 0,
      share: statusMap.shipped?.share || 0,
      revenue: statusMap.shipped?.revenue || 0,
    },
    {
      key: 'canceled',
      filterValue: 'canceled_all',
      label: 'Canceled',
      tone: 'danger',
      count: canceledCombined.count,
      share: canceledCombined.share,
      revenue: canceledCombined.revenue,
      hint: canceledCombined.adminCount > 0 ? `${canceledCombined.adminCount} by admin` : null,
    },
    {
      key: 'expired',
      filterValue: '4',
      label: 'Expired',
      tone: 'neutral',
      count: statusMap.expired?.count || 0,
      share: statusMap.expired?.share || 0,
      revenue: statusMap.expired?.revenue || 0,
    },
  ];

  const actionQueueCount = actionNeeded.toShip || 0;
  const showOpsRibbon =
    !loadingAnalytics &&
    (actionQueueCount > 0 || (inventory && inventory.outOfStockSkus > 0));

  const rangeDisplay =
    startDate && endDate
      ? `${dayjs(startDate).format('DD MMM YYYY')} – ${dayjs(endDate).format('DD MMM YYYY')}`
      : 'Select range';

  return (
    <Main>
      <DashboardContainer>
        {/* Page Header */}
        <HeaderDivider>
          <Flex justifyContent="space-between" alignItems="center" gap={4} wrap="wrap">
            <Box>
              <Flex alignItems="center" gap={3} wrap="wrap">
                <Typography variant="alpha" as="h1">
                  Dashboard
                </Typography>
                <LiveBadge label="ANALYTICS" />
              </Flex>
              <Flex alignItems="center" gap={2} wrap="wrap" marginTop={1}>
                <Typography variant="pi" textColor="neutral600">
                  Period: <strong>{rangeDisplay}</strong>
                </Typography>
                {comparison?.previousRange?.label && (
                  <Typography variant="pi" textColor="neutral500">
                    • Compared vs {comparison.previousRange.label}
                  </Typography>
                )}
                {analytics?.meta?.syncedAt && (
                  <Typography variant="pi" textColor="neutral500">
                    • Updated {formatDateTime(analytics.meta.syncedAt, 'HH:mm:ss')}
                  </Typography>
                )}
              </Flex>
            </Box>

            <Flex alignItems="center" gap={2} wrap="wrap">
              <Button
                variant="tertiary"
                size="S"
                startIcon={<ArrowClockwise />}
                onClick={handleRefreshAll}
                loading={loadingAnalytics}
              >
                Refresh
              </Button>
              <Button
                variant="secondary"
                size="S"
                onClick={() => navigate('/plugins/strapi-5-plugin-orders')}
              >
                Open Orders
              </Button>
            </Flex>
          </Flex>
        </HeaderDivider>

        {/* Feedback / Error Alerts */}
        {feedback && (
          <Box marginBottom={4}>
            <Alert
              closeLabel="Close"
              title={feedback.title}
              variant={feedback.variant}
              onClose={() => setFeedback(null)}
            >
              {feedback.message}
            </Alert>
          </Box>
        )}

        {analyticsError && (
          <Box marginBottom={4}>
            <Alert
              closeLabel="Close"
              title="Analytics Error"
              variant="danger"
              onClose={() => setAnalyticsError(null)}
            >
              {analyticsError}
            </Alert>
          </Box>
        )}

        {/* Filter & Export Toolbar */}
        <ToolbarCard>
          <Flex direction="column" alignItems="stretch" gap={3} style={{ width: '100%' }}>
            {/* Row 1: Quick Date Presets + Order Type Segmented Filter */}
            <Flex
              justifyContent="space-between"
              alignItems="center"
              gap={3}
              wrap="wrap"
              style={{ width: '100%' }}
            >
              <Flex alignItems="center" gap={2} wrap="wrap">
                <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                  Quick Range:
                </Typography>
                {DATE_PRESETS.map((preset) => (
                  <PresetBtn
                    key={preset.key}
                    type="button"
                    $active={activePreset === preset.key}
                    onClick={() => handleSelectPreset(preset.key)}
                  >
                    {preset.label}
                  </PresetBtn>
                ))}
              </Flex>

              <Flex alignItems="center" gap={2} wrap="wrap">
                <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                  Type:
                </Typography>
                <SegmentedGroup>
                  <SegmentedBtn
                    type="button"
                    $active={orderType === 'all'}
                    onClick={() => handleOrderTypeChange('all')}
                  >
                    All Orders
                  </SegmentedBtn>
                  <SegmentedBtn
                    type="button"
                    $active={orderType === 'ready'}
                    onClick={() => handleOrderTypeChange('ready')}
                  >
                    Ready Stock
                  </SegmentedBtn>
                  <SegmentedBtn
                    type="button"
                    $active={orderType === 'po'}
                    onClick={() => handleOrderTypeChange('po')}
                  >
                    Pre-Order
                  </SegmentedBtn>
                </SegmentedGroup>
              </Flex>
            </Flex>

            {/* Row 2: Custom Date Pickers + Apply + Export Controls */}
            <Flex
              justifyContent="space-between"
              alignItems="flex-end"
              gap={3}
              wrap="wrap"
              paddingTop={3}
              style={{ width: '100%', borderTop: '1px solid rgba(142, 142, 169, 0.16)' }}
            >
              <Flex alignItems="flex-end" gap={3} wrap="wrap">
                <Box style={{ minWidth: 168 }}>
                  <Typography
                    variant="pi"
                    fontWeight="bold"
                    textColor="neutral600"
                    style={{ display: 'block', marginBottom: 4 }}
                  >
                    Start Date
                  </Typography>
                  <DatePicker
                    id="dashboard_start_date"
                    size="S"
                    value={startDate}
                    onChange={handleStartChange}
                    aria-label="Start Date"
                  />
                </Box>

                <Box style={{ minWidth: 168 }}>
                  <Typography
                    variant="pi"
                    fontWeight="bold"
                    textColor="neutral600"
                    style={{ display: 'block', marginBottom: 4 }}
                  >
                    End Date
                  </Typography>
                  <DatePicker
                    id="dashboard_end_date"
                    size="S"
                    value={endDate}
                    onChange={handleEndChange}
                    aria-label="End Date"
                  />
                </Box>

                <Button
                  size="S"
                  onClick={handleApply}
                  loading={loadingAnalytics}
                  disabled={!startDate || !endDate}
                >
                  Apply Range
                </Button>
              </Flex>

              <Flex alignItems="flex-end" gap={2} wrap="wrap">
                <Box style={{ minWidth: 185 }}>
                  <Typography
                    variant="pi"
                    fontWeight="bold"
                    textColor="neutral600"
                    style={{ display: 'block', marginBottom: 4 }}
                  >
                    Export Status Filter
                  </Typography>
                  <SingleSelect
                    size="S"
                    value={exportStatus}
                    onChange={setExportStatus}
                    aria-label="Filter Status Export"
                  >
                    <SingleSelectOption value="all">All Statuses</SingleSelectOption>
                    <SingleSelectOption value="0">Pending</SingleSelectOption>
                    <SingleSelectOption value="1">Paid</SingleSelectOption>
                    <SingleSelectOption value="2">Shipped</SingleSelectOption>
                    <SingleSelectOption value="3">Canceled</SingleSelectOption>
                    <SingleSelectOption value="4">Expired</SingleSelectOption>
                    <SingleSelectOption value="5">Canceled Admin</SingleSelectOption>
                  </SingleSelect>
                </Box>

                <Button
                  size="S"
                  variant="secondary"
                  startIcon={<FileXls />}
                  onClick={handleExport}
                  loading={exporting}
                >
                  Export Excel
                </Button>
              </Flex>
            </Flex>
          </Flex>
        </ToolbarCard>

        {/* Actionable Operational Attention Ribbon */}
        {showOpsRibbon && (
          <OpsRibbon justifyContent="space-between" alignItems="center" gap={3} wrap="wrap">
            <Flex alignItems="center" gap={2}>
              <Box color="warning700">
                <WarningCircle width={16} height={16} />
              </Box>
              <Typography variant="pi" fontWeight="bold" textColor="warning700">
                Needs Attention:
              </Typography>
            </Flex>

            <Flex alignItems="center" gap={2} wrap="wrap">
              {(actionNeeded.toShip || 0) > 0 && (
                <OpsChipButton type="button" onClick={() => jumpToRecentStatus('1')}>
                  <span>{formatNumber(actionNeeded.toShip)} Paid awaiting shipment</span>
                  {actionNeeded.paidWithoutAwb > 0 && (
                    <StatusPill tone="warning" compact>
                      {actionNeeded.paidWithoutAwb} no AWB
                    </StatusPill>
                  )}
                </OpsChipButton>
              )}

              {inventory?.outOfStockSkus > 0 && (
                <OpsChipButton
                  type="button"
                  onClick={() => navigate('/plugins/strapi-5-plugin-import/stock')}
                >
                  <span>{formatNumber(inventory.outOfStockSkus)} SKUs out of stock</span>
                </OpsChipButton>
              )}
            </Flex>
          </OpsRibbon>
        )}

        {/* Executive KPI Cards Row */}
        <KpiGrid>
          {/* 1. Total Revenue */}
          <KpiCardShell $tone="primary">
            <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                TOTAL REVENUE
              </Typography>
              <ToneIconBox $tone="primary">
                <TrendUp />
              </ToneIconBox>
            </Flex>

            {loadingAnalytics ? (
              <SkeletonBlock $height="32px" $width="80%" />
            ) : (
              <Box>
                <KpiValueText
                  variant="alpha"
                  textColor="neutral900"
                  title={formatIDR(summary.revenue || 0)}
                >
                  {formatIDR(summary.revenue || 0, {
                    compact: (summary.revenue || 0) >= 1_000_000_000,
                  })}
                </KpiValueText>
              </Box>
            )}

            <Flex justifyContent="space-between" alignItems="center" gap={2} wrap="wrap">
              <DeltaBadge delta={comparison.revenue} />
              <Typography variant="pi" textColor="neutral600">
                Paid &amp; Shipped
              </Typography>
            </Flex>
          </KpiCardShell>

          {/* 2. Total Orders */}
          <KpiCardShell $tone="success">
            <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                TOTAL ORDERS
              </Typography>
              <ToneIconBox $tone="success">
                <ShoppingCart />
              </ToneIconBox>
            </Flex>

            {loadingAnalytics ? (
              <SkeletonBlock $height="32px" $width="55%" />
            ) : (
              <KpiValueText variant="alpha" textColor="neutral900">
                {formatNumber(summary.totalOrders || 0)}
              </KpiValueText>
            )}

            <Flex justifyContent="space-between" alignItems="center" gap={2} wrap="wrap">
              <DeltaBadge delta={comparison.orders} />
              <Typography variant="pi" textColor="neutral600">
                {formatNumber(summary.successfulOrders || 0)} paid ({formatPercent(summary.conversionRate || 0)})
              </Typography>
            </Flex>
          </KpiCardShell>

          {/* 3. Average Order Value */}
          <KpiCardShell $tone="secondary">
            <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                AVG ORDER VALUE
              </Typography>
              <ToneIconBox $tone="secondary">
                <PriceTag />
              </ToneIconBox>
            </Flex>

            {loadingAnalytics ? (
              <SkeletonBlock $height="32px" $width="70%" />
            ) : (
              <KpiValueText variant="alpha" textColor="neutral900">
                {formatIDR(summary.aov || 0)}
              </KpiValueText>
            )}

            <Flex justifyContent="space-between" alignItems="center" gap={2} wrap="wrap">
              <DeltaBadge delta={comparison.aov} />
              <Typography variant="pi" textColor="neutral600">
                {summary.avgItemsPerOrder || 0} items / order
              </Typography>
            </Flex>
          </KpiCardShell>

          {/* 4. Items Sold */}
          <KpiCardShell $tone="alternative">
            <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                ITEMS SOLD
              </Typography>
              <ToneIconBox $tone="alternative">
                <Stack />
              </ToneIconBox>
            </Flex>

            {loadingAnalytics ? (
              <SkeletonBlock $height="32px" $width="55%" />
            ) : (
              <KpiValueText variant="alpha" textColor="neutral900">
                {formatNumber(summary.itemsSold || 0)}
              </KpiValueText>
            )}

            <Flex justifyContent="space-between" alignItems="center" gap={2} wrap="wrap">
              <DeltaBadge delta={comparison.itemsSold} />
              <Typography variant="pi" textColor="neutral600">
                Ready {formatNumber(summary.orderTypeSplit?.readyStock?.items || 0)} • PO{' '}
                {formatNumber(summary.orderTypeSplit?.preOrder?.items || 0)}
              </Typography>
            </Flex>
          </KpiCardShell>

          {/* 5. Action Queue */}
          <KpiCardShell $tone={actionQueueCount > 0 ? 'warning' : 'success'}>
            <Flex justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                ACTION QUEUE
              </Typography>
              <ToneIconBox $tone={actionQueueCount > 0 ? 'warning' : 'success'}>
                <WarningCircle />
              </ToneIconBox>
            </Flex>

            {loadingAnalytics ? (
              <SkeletonBlock $height="32px" $width="50%" />
            ) : (
              <KpiValueText
                variant="alpha"
                textColor={actionQueueCount > 0 ? 'warning700' : 'success700'}
              >
                {formatNumber(actionQueueCount)}
              </KpiValueText>
            )}

            <Flex justifyContent="space-between" alignItems="center" gap={2} wrap="wrap">
              <StatusPill tone={actionQueueCount > 0 ? 'warning' : 'success'} compact>
                {actionNeeded.toShip || 0} to ship
              </StatusPill>
              <Typography variant="pi" textColor="neutral600">
                {actionNeeded.paidUnprinted || 0} unprinted
              </Typography>
            </Flex>
          </KpiCardShell>
        </KpiGrid>

        {/* Order Status Pipeline Strip (Clickable to filter Recent Orders) */}
        <StatusStripGrid>
          {statusTiles.map((tile) => {
            const isActive = recentStatusFilter === tile.filterValue;
            return (
              <StatusTileButton
                key={tile.key}
                type="button"
                $active={isActive}
                $tone={tile.tone}
                onClick={() => jumpToRecentStatus(tile.filterValue)}
                title={`Click to filter Recent Orders by ${tile.label}`}
              >
                <Flex justifyContent="space-between" alignItems="center" gap={1}>
                  <StatusPill tone={tile.tone} dot compact>
                    {tile.label}
                  </StatusPill>
                  <Typography variant="pi" textColor="neutral500" fontWeight="semiBold">
                    {formatPercent(tile.share, 0)}
                  </Typography>
                </Flex>

                {loadingAnalytics ? (
                  <SkeletonBlock $height="26px" $width="50%" />
                ) : (
                  <Flex justifyContent="space-between" alignItems="baseline" gap={2} marginTop={1}>
                    <Typography variant="beta" fontWeight="bold" textColor="neutral900">
                      {formatNumber(tile.count)}
                    </Typography>
                    <Typography variant="pi" textColor="neutral600" fontWeight="semiBold">
                      {formatIDR(tile.revenue, { compact: true })}
                    </Typography>
                  </Flex>
                )}

                {tile.hint && (
                  <Typography variant="pi" textColor="danger600" style={{ fontSize: '1.05rem' }}>
                    {tile.hint}
                  </Typography>
                )}
              </StatusTileButton>
            );
          })}
        </StatusStripGrid>

        {/* Main Trend Chart & Order Distribution Doughnut */}
        <AnalyticsCharts data={analytics} loading={loadingAnalytics} />

        {/* Deep-Dive Insights: Top Products, Financial Summary, Channel Breakdown, Customers & Inventory */}
        <InsightsSection data={analytics} loading={loadingAnalytics} />

        {/* Recent Orders Interactive Table */}
        <div ref={recentOrdersRef}>
          <RecentOrdersPanel
            orders={recentOrders}
            loading={loadingOrders}
            statusFilter={recentStatusFilter}
            onStatusFilterChange={setRecentStatusFilter}
            searchQuery={recentSearch}
            onSearchQueryChange={setRecentSearch}
          />
        </div>
      </DashboardContainer>
    </Main>
  );
};

export { HomePage };
