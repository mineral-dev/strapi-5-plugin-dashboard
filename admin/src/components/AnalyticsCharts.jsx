import { Box, Flex, Typography } from '@strapi/design-system';
import { ChartPie, PresentationChart } from '@strapi/icons';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { useMemo, useState } from 'react';
import { Chart, Doughnut } from 'react-chartjs-2';
import styled, { useTheme } from 'styled-components';
import { formatIDR, formatNumber, formatPercent, getOrderStatusMeta } from '../utils/format';
import {
  ChartsGrid,
  EmptyStateBox,
  PanelCard,
  PanelHeader,
  ProgressFill,
  ProgressTrack,
  SegmentedBtn,
  SegmentedGroup,
  SkeletonBlock,
  StatusPill,
} from './DashboardPrimitives';

ChartJS.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
);

const ChartCanvasWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 330px;
  padding: 16px 20px 18px;
`;

const DoughnutWrapper = styled.div`
  position: relative;
  width: 176px;
  height: 176px;
  margin: 0 auto;
`;

const DoughnutCenter = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  text-align: center;
`;

const LegendList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
`;

const LegendRow = styled(Flex)`
  padding: 5px 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.neutral100};
`;

const ColorSwatch = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex-shrink: 0;
  background: ${({ $color }) => $color};
`;

const SplitBarTrack = styled.div`
  display: flex;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.neutral150};
`;

const SplitBarSegment = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background: ${({ $color }) => $color};
  transition: width 0.3s ease;
`;

export const AnalyticsCharts = ({ data, loading }) => {
  const theme = useTheme();
  const [chartMode, setChartMode] = useState('revenue');

  const series = data?.series || [];
  const statusBreakdown = data?.statusBreakdown || [];
  const summary = data?.summary || {};
  const granularity = data?.meta?.granularity || 'day';

  const colors = theme?.colors || {};
  const gridColor = colors.neutral150 || '#EAEAEF';
  const textColor = colors.neutral600 || '#666687';
  const tooltipBg = colors.neutral900 || '#212134';
  const tooltipText = colors.neutral0 || '#FFFFFF';

  const mainChartData = useMemo(() => {
    const labels = series.map((b) => b.label);

    if (chartMode === 'statuses') {
      return {
        labels,
        datasets: [
          {
            type: 'bar',
            label: 'Shipped',
            data: series.map((b) => b.shipped),
            backgroundColor: '#4945FF',
            borderRadius: 3,
            stack: 'status',
          },
          {
            type: 'bar',
            label: 'Paid',
            data: series.map((b) => b.paid),
            backgroundColor: '#328048',
            borderRadius: 3,
            stack: 'status',
          },
          {
            type: 'bar',
            label: 'Pending',
            data: series.map((b) => b.pending),
            backgroundColor: '#D9822F',
            borderRadius: 3,
            stack: 'status',
          },
          {
            type: 'bar',
            label: 'Canceled',
            data: series.map((b) => b.canceled),
            backgroundColor: '#D02B20',
            borderRadius: 3,
            stack: 'status',
          },
          {
            type: 'bar',
            label: 'Expired',
            data: series.map((b) => b.expired),
            backgroundColor: '#8E8EA9',
            borderRadius: 3,
            stack: 'status',
          },
        ],
      };
    }

    if (chartMode === 'financial') {
      return {
        labels,
        datasets: [
          {
            type: 'bar',
            label: 'Shipped Revenue',
            data: series.map((b) => b.revenueShipped),
            backgroundColor: 'rgba(73, 69, 255, 0.85)',
            borderRadius: 4,
            stack: 'rev',
          },
          {
            type: 'bar',
            label: 'Paid Revenue (Awaiting Ship)',
            data: series.map((b) => b.revenuePaid),
            backgroundColor: 'rgba(50, 128, 72, 0.85)',
            borderRadius: 4,
            stack: 'rev',
          },
          {
            type: 'line',
            label: 'Promo Discounts',
            data: series.map((b) => b.discount),
            borderColor: '#D9822F',
            backgroundColor: '#D9822F',
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 3,
            tension: 0.3,
          },
        ],
      };
    }

    // Default: Revenue & Orders dual-axis
    return {
      labels,
      datasets: [
        {
          type: 'line',
          label: 'Revenue (Paid + Shipped)',
          data: series.map((b) => b.revenue),
          borderColor: '#4945FF',
          backgroundColor: 'rgba(73, 69, 255, 0.12)',
          borderWidth: 2.5,
          pointRadius: series.length > 35 ? 1.5 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#4945FF',
          fill: true,
          tension: 0.35,
          yAxisID: 'y',
          order: 1,
        },
        {
          type: 'bar',
          label: 'Paid & Shipped Orders',
          data: series.map((b) => b.successfulOrders),
          backgroundColor: 'rgba(50, 128, 72, 0.78)',
          borderRadius: 4,
          maxBarThickness: 26,
          yAxisID: 'y1',
          order: 2,
        },
        {
          type: 'bar',
          label: 'Total Orders',
          data: series.map((b) => b.orders),
          backgroundColor: 'rgba(142, 142, 169, 0.32)',
          borderRadius: 4,
          maxBarThickness: 26,
          yAxisID: 'y1',
          order: 3,
        },
      ],
    };
  }, [series, chartMode]);

  const mainChartOptions = useMemo(() => {
    const isMoneyPrimary = chartMode === 'revenue' || chartMode === 'financial';
    const isStacked = chartMode === 'statuses' || chartMode === 'financial';

    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: textColor,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 14,
            font: { size: 11, weight: '600' },
          },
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
              return series[idx]?.fullLabel || items?.[0]?.label || '';
            },
            label: (ctx) => {
              const label = ctx.dataset.label || '';
              const val = ctx.parsed.y ?? 0;
              const isCurrencySeries =
                ctx.dataset.yAxisID === 'y' || chartMode === 'financial';
              if (isCurrencySeries) {
                return ` ${label}: ${formatIDR(val)}`;
              }
              return ` ${label}: ${formatNumber(val)} orders`;
            },
          },
        },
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
            font: { size: 11 },
          },
        },
        y: {
          type: 'linear',
          position: 'left',
          stacked: chartMode === 'statuses',
          beginAtZero: true,
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            font: { size: 11 },
            callback: (val) =>
              isMoneyPrimary ? formatIDR(val, { compact: true }) : formatNumber(val),
          },
        },
        ...(chartMode === 'revenue'
          ? {
              y1: {
                type: 'linear',
                position: 'right',
                beginAtZero: true,
                grid: { drawOnChartArea: false },
                ticks: {
                  color: textColor,
                  precision: 0,
                  font: { size: 11 },
                  callback: (val) => formatNumber(val),
                },
              },
            }
          : {}),
      },
    };
  }, [chartMode, gridColor, textColor, tooltipBg, tooltipText, series]);

  // Doughnut data (exclude Verification 999; show statuses with count > 0 or fallback)
  const visibleStatuses = useMemo(
    () => statusBreakdown.filter((s) => Number(s.code) !== 999),
    [statusBreakdown]
  );

  const nonZeroStatuses = useMemo(
    () => visibleStatuses.filter((s) => s.count > 0),
    [visibleStatuses]
  );

  const doughnutData = useMemo(() => {
    if (nonZeroStatuses.length === 0) {
      return {
        labels: ['No Orders'],
        datasets: [
          {
            data: [1],
            backgroundColor: [colors.neutral200 || '#DCDCE4'],
            borderWidth: 0,
          },
        ],
      };
    }

    return {
      labels: nonZeroStatuses.map((s) => s.label),
      datasets: [
        {
          data: nonZeroStatuses.map((s) => s.count),
          backgroundColor: nonZeroStatuses.map((s) => getOrderStatusMeta(s.code).chartColor),
          borderColor: colors.neutral0 || '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 5,
        },
      ],
    };
  }, [nonZeroStatuses, colors]);

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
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
              if (!item) return '';
              return ` ${item.label}: ${formatNumber(item.count)} (${formatPercent(item.share)}) • ${formatIDR(item.revenue, { compact: true })}`;
            },
          },
        },
      },
    }),
    [nonZeroStatuses, tooltipBg, tooltipText]
  );

  const orderTypeSplit = summary?.orderTypeSplit || {
    readyStock: { orders: 0, revenue: 0, items: 0 },
    preOrder: { orders: 0, revenue: 0, items: 0 },
  };
  const totalTypedOrders =
    (orderTypeSplit.readyStock?.orders || 0) + (orderTypeSplit.preOrder?.orders || 0);
  const readyPct =
    totalTypedOrders > 0
      ? Math.round(((orderTypeSplit.readyStock?.orders || 0) / totalTypedOrders) * 100)
      : 0;
  const poPct = totalTypedOrders > 0 ? 100 - readyPct : 0;

  const actionNeeded = summary?.actionNeeded || {};
  const totalPaidToShip = actionNeeded.toShip || 0;
  const awbReadyPct =
    totalPaidToShip > 0
      ? Math.round(((actionNeeded.paidWithAwb || 0) / totalPaidToShip) * 100)
      : 100;

  const granularityLabel =
    granularity === 'hour' ? 'Hourly' : granularity === 'month' ? 'Monthly' : 'Daily';

  return (
    <ChartsGrid>
      {/* Main Multi-Mode Trend Chart */}
      <PanelCard>
        <PanelHeader justifyContent="space-between" alignItems="center">
          <Flex alignItems="center" gap={2}>
            <Box color="primary600">
              <PresentationChart width={18} height={18} />
            </Box>
            <Box>
              <Typography variant="delta" fontWeight="bold">
                Sales &amp; Orders Trend
              </Typography>
              <Box>
                <Typography variant="pi" textColor="neutral600">
                  {granularityLabel} performance across selected period
                </Typography>
              </Box>
            </Box>
          </Flex>

          <SegmentedGroup>
            <SegmentedBtn
              type="button"
              $active={chartMode === 'revenue'}
              onClick={() => setChartMode('revenue')}
            >
              Revenue &amp; Orders
            </SegmentedBtn>
            <SegmentedBtn
              type="button"
              $active={chartMode === 'statuses'}
              onClick={() => setChartMode('statuses')}
            >
              By Status
            </SegmentedBtn>
            <SegmentedBtn
              type="button"
              $active={chartMode === 'financial'}
              onClick={() => setChartMode('financial')}
            >
              Financial Flow
            </SegmentedBtn>
          </SegmentedGroup>
        </PanelHeader>

        <ChartCanvasWrapper>
          {loading ? (
            <Flex
              direction="column"
              alignItems="stretch"
              gap={3}
              style={{ height: '100%', width: '100%' }}
              justifyContent="center"
            >
              <SkeletonBlock $height="24px" $width="38%" />
              <SkeletonBlock $height="220px" $width="100%" $radius="8px" />
            </Flex>
          ) : series.length === 0 ? (
            <EmptyStateBox style={{ height: '100%' }}>
              <Typography variant="delta" textColor="neutral600">
                No chart data available
              </Typography>
              <Typography variant="pi" textColor="neutral500">
                Adjust the date range or order type filter to view analytics.
              </Typography>
            </EmptyStateBox>
          ) : (
            <Chart
              key={chartMode}
              type="bar"
              data={mainChartData}
              options={mainChartOptions}
            />
          )}
        </ChartCanvasWrapper>
      </PanelCard>

      {/* Status Distribution & Fulfillment Panel */}
      <PanelCard style={{ display: 'flex', flexDirection: 'column' }}>
        <PanelHeader justifyContent="space-between" alignItems="center">
          <Flex alignItems="center" gap={2}>
            <Box color="primary600">
              <ChartPie width={18} height={18} />
            </Box>
            <Box>
              <Typography variant="delta" fontWeight="bold">
                Order Distribution
              </Typography>
              <Box>
                <Typography variant="pi" textColor="neutral600">
                  Status mix &amp; fulfillment readiness
                </Typography>
              </Box>
            </Box>
          </Flex>
          <StatusPill tone="primary" compact>
            {formatPercent(summary?.conversionRate || 0)} Paid
          </StatusPill>
        </PanelHeader>

        <Box padding={5} style={{ flexGrow: 1 }}>
          {loading ? (
            <Flex direction="column" gap={4} alignItems="center">
              <SkeletonBlock $width="160px" $height="160px" $radius="999px" />
              <SkeletonBlock $height="28px" />
              <SkeletonBlock $height="28px" />
              <SkeletonBlock $height="28px" />
            </Flex>
          ) : (
            <>
              <DoughnutWrapper>
                <Doughnut data={doughnutData} options={doughnutOptions} />
                <DoughnutCenter>
                  <Typography variant="alpha" fontWeight="bold" style={{ fontSize: '2.2rem', lineHeight: 1.1 }}>
                    {formatNumber(summary?.totalOrders || 0)}
                  </Typography>
                  <Typography variant="pi" textColor="neutral600">
                    Total Orders
                  </Typography>
                </DoughnutCenter>
              </DoughnutWrapper>

              <LegendList>
                {(nonZeroStatuses.length > 0 ? nonZeroStatuses : visibleStatuses.slice(0, 4)).map(
                  (item) => {
                    const meta = getOrderStatusMeta(item.code);
                    return (
                      <LegendRow key={item.code} justifyContent="space-between" alignItems="center" gap={2}>
                        <Flex alignItems="center" gap={2}>
                          <ColorSwatch $color={meta.chartColor} />
                          <Typography variant="pi" fontWeight="semiBold" textColor="neutral800">
                            {item.label}
                          </Typography>
                        </Flex>
                        <Flex alignItems="center" gap={2}>
                          <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                            {formatNumber(item.count)}
                          </Typography>
                          <Typography variant="pi" textColor="neutral500" style={{ minWidth: 42, textAlign: 'right' }}>
                            {formatPercent(item.share, 0)}
                          </Typography>
                        </Flex>
                      </LegendRow>
                    );
                  }
                )}
              </LegendList>

              {/* Ready Stock vs Pre-Order Split */}
              <Box marginTop={5} paddingTop={4} style={{ borderTop: `1px solid ${gridColor}` }}>
                <Flex justifyContent="space-between" alignItems="center" marginBottom={2}>
                  <Typography variant="pi" fontWeight="bold" textColor="neutral700">
                    Ready Stock vs Pre-Order
                  </Typography>
                  <Typography variant="pi" textColor="neutral600">
                    {readyPct}% / {poPct}%
                  </Typography>
                </Flex>
                <SplitBarTrack>
                  <SplitBarSegment $pct={readyPct} $color="#328048" />
                  <SplitBarSegment $pct={poPct} $color="#D9822F" />
                </SplitBarTrack>
                <Flex justifyContent="space-between" marginTop={2} gap={2}>
                  <Typography variant="pi" textColor="neutral600">
                    Ready: <strong>{formatNumber(orderTypeSplit.readyStock?.orders || 0)}</strong> (
                    {formatIDR(orderTypeSplit.readyStock?.revenue || 0, { compact: true })})
                  </Typography>
                  <Typography variant="pi" textColor="neutral600">
                    PO: <strong>{formatNumber(orderTypeSplit.preOrder?.orders || 0)}</strong> (
                    {formatIDR(orderTypeSplit.preOrder?.revenue || 0, { compact: true })})
                  </Typography>
                </Flex>
              </Box>

              {/* Paid Orders Shipping Readiness */}
              {totalPaidToShip > 0 && (
                <Box marginTop={4} paddingTop={3} style={{ borderTop: `1px solid ${gridColor}` }}>
                  <Flex justifyContent="space-between" alignItems="center" marginBottom={1}>
                    <Typography variant="pi" fontWeight="bold" textColor="neutral700">
                      Paid Orders AWB Readiness
                    </Typography>
                    <Typography variant="pi" textColor="neutral600">
                      {actionNeeded.paidWithAwb || 0} / {totalPaidToShip} have AWB
                    </Typography>
                  </Flex>
                  <ProgressTrack $height="7px">
                    <ProgressFill $pct={awbReadyPct} $tone={awbReadyPct >= 80 ? 'success' : 'warning'} />
                  </ProgressTrack>
                </Box>
              )}
            </>
          )}
        </Box>
      </PanelCard>
    </ChartsGrid>
  );
};
