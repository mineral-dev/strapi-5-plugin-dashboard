import { Box, Button, Flex, Typography } from '@strapi/design-system';
import {
  Archive,
  ArrowRight,
  Gift,
  Graph,
  PaperPlane,
  PinMap,
  PriceTag,
  Sparkle,
  Store,
  User,
} from '@strapi/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { formatIDR, formatNumber, formatPercent } from '../utils/format';
import {
  EmptyStateBox,
  HealthGrid,
  InsightsGrid,
  PanelCard,
  PanelHeader,
  ProgressFill,
  ProgressTrack,
  RankBadge,
  SegmentedBtn,
  SegmentedGroup,
  SkeletonBlock,
  StatusPill,
  ToneIconBox,
} from './DashboardPrimitives';

const ListScroll = styled.div`
  max-height: 390px;
  overflow-y: auto;
  padding: 12px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ProductRow = styled.div`
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  background: ${({ theme }) => theme.colors.neutral100};
  transition: border-color 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
  }
`;

const SkuTag = styled.span`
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

const LedgerRow = styled(Flex)`
  padding: 9px 0;
  border-bottom: 1px dashed ${({ theme }) => theme.colors.neutral200};

  &:last-child {
    border-bottom: none;
  }
`;

const TotalBanner = styled(Flex)`
  padding: 12px 14px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.primary100};
  border: 1px solid ${({ theme }) => theme.colors.primary200};
  margin-top: 10px;
`;

const SecondaryBox = styled(Box)`
  padding: 10px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;

const BreakdownItem = styled.div`
  padding: 9px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;

const HealthMiniStat = styled(Box)`
  flex: 1;
  min-width: 110px;
  padding: 10px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
`;

export const InsightsSection = ({ data, loading }) => {
  const navigate = useNavigate();
  const [breakdownTab, setBreakdownTab] = useState('payments');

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
      return (
        <ListScroll>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBlock key={i} $height="48px" $radius="8px" />
          ))}
        </ListScroll>
      );
    }

    if (breakdownTab === 'payments') {
      if (paymentBreakdown.length === 0) {
        return (
          <EmptyStateBox>
            <Typography variant="pi" textColor="neutral500">
              No paid payment method data in this period.
            </Typography>
          </EmptyStateBox>
        );
      }
      return (
        <ListScroll>
          {paymentBreakdown.map((item, idx) => (
            <BreakdownItem key={item.label || idx}>
              <Flex justifyContent="space-between" alignItems="center" marginBottom={1} gap={2}>
                <Typography variant="omega" fontWeight="semiBold" textColor="neutral800">
                  {item.label}
                </Typography>
                <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                  {formatIDR(item.revenue, { compact: true })}
                </Typography>
              </Flex>
              <Flex justifyContent="space-between" alignItems="center" marginBottom={2}>
                <Typography variant="pi" textColor="neutral600">
                  {formatNumber(item.orders)} orders
                </Typography>
                <Typography variant="pi" fontWeight="semiBold" textColor="primary600">
                  {formatPercent(item.share)}
                </Typography>
              </Flex>
              <ProgressTrack $height="5px">
                <ProgressFill $pct={item.share} $tone="primary" />
              </ProgressTrack>
            </BreakdownItem>
          ))}
        </ListScroll>
      );
    }

    if (breakdownTab === 'couriers') {
      if (shippingBreakdown.length === 0) {
        return (
          <EmptyStateBox>
            <Typography variant="pi" textColor="neutral500">
              No shipping courier data in this period.
            </Typography>
          </EmptyStateBox>
        );
      }
      return (
        <ListScroll>
          {shippingBreakdown.map((item, idx) => (
            <BreakdownItem key={item.service || idx}>
              <Flex justifyContent="space-between" alignItems="center" marginBottom={1} gap={2}>
                <Flex alignItems="center" gap={2}>
                  <PaperPlane width={13} height={13} />
                  <Typography variant="omega" fontWeight="semiBold" textColor="neutral800">
                    {item.service}
                  </Typography>
                </Flex>
                <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                  {formatNumber(item.orders)} shipments
                </Typography>
              </Flex>
              <Flex justifyContent="space-between" alignItems="center" marginBottom={2}>
                <Typography variant="pi" textColor="neutral600">
                  Shipping cost: {formatIDR(item.shippingCost, { compact: true })}
                </Typography>
                <Typography variant="pi" fontWeight="semiBold" textColor="success600">
                  {formatPercent(item.share)}
                </Typography>
              </Flex>
              <ProgressTrack $height="5px">
                <ProgressFill $pct={item.share} $tone="success" />
              </ProgressTrack>
            </BreakdownItem>
          ))}
        </ListScroll>
      );
    }

    if (breakdownTab === 'regions') {
      if (cityBreakdown.length === 0) {
        return (
          <EmptyStateBox>
            <Typography variant="pi" textColor="neutral500">
              No destination region data in this period.
            </Typography>
          </EmptyStateBox>
        );
      }
      return (
        <ListScroll>
          {cityBreakdown.map((item, idx) => (
            <BreakdownItem key={`${item.city}-${idx}`}>
              <Flex justifyContent="space-between" alignItems="center" marginBottom={1} gap={2}>
                <Box style={{ minWidth: 0 }}>
                  <Flex alignItems="center" gap={1}>
                    <PinMap width={12} height={12} />
                    <Typography variant="omega" fontWeight="semiBold" textColor="neutral800" ellipsis>
                      {item.city}
                    </Typography>
                  </Flex>
                  {item.province && (
                    <Typography variant="pi" textColor="neutral500">
                      {item.province}
                    </Typography>
                  )}
                </Box>
                <Box style={{ textAlign: 'right', flexShrink: 0 }}>
                  <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                    {formatIDR(item.revenue, { compact: true })}
                  </Typography>
                  <Box>
                    <Typography variant="pi" textColor="neutral600">
                      {formatNumber(item.orders)} orders ({formatPercent(item.share, 0)})
                    </Typography>
                  </Box>
                </Box>
              </Flex>
              <ProgressTrack $height="5px">
                <ProgressFill $pct={item.share} $tone="secondary" />
              </ProgressTrack>
            </BreakdownItem>
          ))}
        </ListScroll>
      );
    }

    // Promo codes tab
    if (promoBreakdown.length === 0) {
      return (
        <EmptyStateBox>
          <Typography variant="pi" textColor="neutral500">
            No promo codes redeemed on paid orders in this period.
          </Typography>
        </EmptyStateBox>
      );
    }
    const maxUses = promoBreakdown.reduce((m, p) => Math.max(m, p.uses || 0), 1);
    return (
      <ListScroll>
        {promoBreakdown.map((item, idx) => (
          <BreakdownItem key={item.code || idx}>
            <Flex justifyContent="space-between" alignItems="center" marginBottom={1} gap={2}>
              <Flex alignItems="center" gap={2}>
                <Gift width={13} height={13} />
                <SkuTag>{item.code}</SkuTag>
              </Flex>
              <StatusPill tone="warning" compact>
                {formatNumber(item.uses)}x used
              </StatusPill>
            </Flex>
            <Flex justifyContent="space-between" alignItems="center" marginBottom={2}>
              <Typography variant="pi" textColor="danger600">
                Discount: -{formatIDR(item.totalDiscount, { compact: true })}
              </Typography>
              <Typography variant="pi" textColor="neutral700" fontWeight="semiBold">
                Rev: {formatIDR(item.attributedRevenue, { compact: true })}
              </Typography>
            </Flex>
            <ProgressTrack $height="5px">
              <ProgressFill $pct={(item.uses / maxUses) * 100} $tone="warning" />
            </ProgressTrack>
          </BreakdownItem>
        ))}
      </ListScroll>
    );
  };

  return (
    <>
      <InsightsGrid>
        {/* 1. Top Selling Products & SKUs */}
        <PanelCard>
          <PanelHeader justifyContent="space-between" alignItems="center">
            <Flex alignItems="center" gap={2}>
              <Box color="warning600">
                <Sparkle width={17} height={17} />
              </Box>
              <Box>
                <Typography variant="delta" fontWeight="bold">
                  Top Selling Products
                </Typography>
                <Box>
                  <Typography variant="pi" textColor="neutral600">
                    Ranked by Paid &amp; Shipped revenue
                  </Typography>
                </Box>
              </Box>
            </Flex>
            <StatusPill tone="neutral" compact>
              Top {topProducts.length}
            </StatusPill>
          </PanelHeader>

          {loading ? (
            <ListScroll>
              {[1, 2, 3, 4].map((i) => (
                <SkeletonBlock key={i} $height="64px" $radius="8px" />
              ))}
            </ListScroll>
          ) : topProducts.length === 0 ? (
            <EmptyStateBox>
              <Typography variant="pi" textColor="neutral500">
                No product sales recorded in this period.
              </Typography>
            </EmptyStateBox>
          ) : (
            <ListScroll>
              {topProducts.map((item, idx) => (
                <ProductRow key={item.key || idx}>
                  <Flex alignItems="flex-start" justifyContent="space-between" gap={3}>
                    <Flex alignItems="flex-start" gap={2} style={{ minWidth: 0, flex: 1 }}>
                      <RankBadge $rank={idx + 1}>{idx + 1}</RankBadge>
                      <Box style={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          variant="omega"
                          fontWeight="semiBold"
                          textColor="neutral800"
                          ellipsis
                          title={item.name}
                        >
                          {item.name}
                        </Typography>
                        <Flex alignItems="center" gap={1} wrap="wrap" marginTop={1}>
                          {item.sku && item.sku !== '-' && <SkuTag>{item.sku}</SkuTag>}
                          {item.variant && (
                            <Typography variant="pi" textColor="neutral600">
                              {item.variant}
                            </Typography>
                          )}
                          {item.is_po && (
                            <StatusPill tone="warning" compact>
                              PO
                            </StatusPill>
                          )}
                        </Flex>
                      </Box>
                    </Flex>

                    <Box style={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                        {formatIDR(item.revenue, { compact: true })}
                      </Typography>
                      <Box>
                        <Typography variant="pi" textColor="success700" fontWeight="semiBold">
                          {formatNumber(item.qty)} pcs
                        </Typography>
                      </Box>
                    </Box>
                  </Flex>

                  <Box marginTop={2}>
                    <ProgressTrack $height="4px">
                      <ProgressFill
                        $pct={((item.revenue || 0) / maxProductRevenue) * 100}
                        $tone={idx === 0 ? 'warning' : 'primary'}
                      />
                    </ProgressTrack>
                  </Box>
                </ProductRow>
              ))}
            </ListScroll>
          )}
        </PanelCard>

        {/* 2. Financial Summary & Rates */}
        <PanelCard>
          <PanelHeader justifyContent="space-between" alignItems="center">
            <Flex alignItems="center" gap={2}>
              <Box color="success600">
                <Graph width={17} height={17} />
              </Box>
              <Box>
                <Typography variant="delta" fontWeight="bold">
                  Financial Summary
                </Typography>
                <Box>
                  <Typography variant="pi" textColor="neutral600">
                    Revenue composition &amp; funnel health
                  </Typography>
                </Box>
              </Box>
            </Flex>
          </PanelHeader>

          <Box padding={5}>
            {loading ? (
              <Flex direction="column" alignItems="stretch" gap={3}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <SkeletonBlock key={i} $height="26px" />
                ))}
              </Flex>
            ) : (
              <>
                <LedgerRow justifyContent="space-between" alignItems="center">
                  <Typography variant="pi" textColor="neutral700">
                    Gross Product Sales
                  </Typography>
                  <Typography variant="pi" fontWeight="bold" textColor="neutral800">
                    {formatIDR(summary.productSales || 0)}
                  </Typography>
                </LedgerRow>

                <LedgerRow justifyContent="space-between" alignItems="center">
                  <Typography variant="pi" textColor="neutral700">
                    Shipping Fees Collected
                  </Typography>
                  <Typography variant="pi" fontWeight="semiBold" textColor="neutral800">
                    +{formatIDR(summary.shippingRevenue || 0)}
                  </Typography>
                </LedgerRow>

                <LedgerRow justifyContent="space-between" alignItems="center">
                  <Typography variant="pi" textColor="neutral700">
                    Insurance &amp; Admin Fees
                  </Typography>
                  <Typography variant="pi" fontWeight="semiBold" textColor="neutral800">
                    +{formatIDR(summary.insuranceAndFees || 0)}
                  </Typography>
                </LedgerRow>

                <LedgerRow justifyContent="space-between" alignItems="center">
                  <Typography variant="pi" textColor="danger600">
                    Promo &amp; Voucher Discounts
                  </Typography>
                  <Typography variant="pi" fontWeight="bold" textColor="danger600">
                    -{formatIDR(summary.totalDiscount || 0)}
                  </Typography>
                </LedgerRow>

                <TotalBanner justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="pi" fontWeight="bold" textColor="primary700">
                      Net Collected (Grand Total)
                    </Typography>
                    <Box>
                      <Typography variant="pi" textColor="primary600">
                        Paid {formatIDR(summary.revenuePaidOnly || 0, { compact: true })} • Shipped{' '}
                        {formatIDR(summary.revenueShippedOnly || 0, { compact: true })}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="delta" fontWeight="bold" textColor="primary700">
                    {formatIDR(summary.revenue || 0)}
                  </Typography>
                </TotalBanner>

                {/* Pending & Lost Revenue */}
                <Flex gap={2} marginTop={3}>
                  <SecondaryBox style={{ flex: 1 }}>
                    <Typography variant="pi" textColor="neutral600">
                      Pending Potential
                    </Typography>
                    <Box marginTop={1}>
                      <Typography variant="omega" fontWeight="bold" textColor="warning700">
                        {formatIDR(summary.pendingRevenue || 0, { compact: true })}
                      </Typography>
                    </Box>
                  </SecondaryBox>
                  <SecondaryBox style={{ flex: 1 }}>
                    <Typography variant="pi" textColor="neutral600">
                      Canceled / Expired
                    </Typography>
                    <Box marginTop={1}>
                      <Typography variant="omega" fontWeight="bold" textColor="danger600">
                        {formatIDR(summary.lostRevenue || 0, { compact: true })}
                      </Typography>
                    </Box>
                  </SecondaryBox>
                </Flex>

                {/* Key Rate Bars */}
                <Flex direction="column" alignItems="stretch" gap={3} marginTop={4}>
                  <Box>
                    <Flex justifyContent="space-between" marginBottom={1}>
                      <Typography variant="pi" textColor="neutral700">
                        Payment Conversion Rate
                      </Typography>
                      <Typography variant="pi" fontWeight="bold" textColor="success700">
                        {formatPercent(summary.conversionRate || 0)}
                      </Typography>
                    </Flex>
                    <ProgressTrack $height="6px">
                      <ProgressFill $pct={summary.conversionRate || 0} $tone="success" />
                    </ProgressTrack>
                  </Box>

                  <Box>
                    <Flex justifyContent="space-between" marginBottom={1}>
                      <Typography variant="pi" textColor="neutral700">
                        Fulfillment Rate (Shipped / Paid)
                      </Typography>
                      <Typography variant="pi" fontWeight="bold" textColor="primary600">
                        {formatPercent(summary.fulfillmentRate || 0)}
                      </Typography>
                    </Flex>
                    <ProgressTrack $height="6px">
                      <ProgressFill $pct={summary.fulfillmentRate || 0} $tone="primary" />
                    </ProgressTrack>
                  </Box>

                  <Box>
                    <Flex justifyContent="space-between" marginBottom={1}>
                      <Typography variant="pi" textColor="neutral700">
                        Drop-off Rate (Canceled + Expired)
                      </Typography>
                      <Typography variant="pi" fontWeight="bold" textColor="danger600">
                        {formatPercent(summary.cancellationRate || 0)}
                      </Typography>
                    </Flex>
                    <ProgressTrack $height="6px">
                      <ProgressFill $pct={summary.cancellationRate || 0} $tone="danger" />
                    </ProgressTrack>
                  </Box>
                </Flex>
              </>
            )}
          </Box>
        </PanelCard>

        {/* 3. Tabbed Channel / Payment / Region / Promo Breakdown */}
        <PanelCard>
          <PanelHeader justifyContent="space-between" alignItems="center">
            <Flex alignItems="center" gap={2}>
              <Box color="primary600">
                <PriceTag width={17} height={17} />
              </Box>
              <Typography variant="delta" fontWeight="bold">
                Channel Breakdown
              </Typography>
            </Flex>

            <SegmentedGroup>
              <SegmentedBtn
                type="button"
                $active={breakdownTab === 'payments'}
                onClick={() => setBreakdownTab('payments')}
              >
                Payments
              </SegmentedBtn>
              <SegmentedBtn
                type="button"
                $active={breakdownTab === 'couriers'}
                onClick={() => setBreakdownTab('couriers')}
              >
                Couriers
              </SegmentedBtn>
              <SegmentedBtn
                type="button"
                $active={breakdownTab === 'regions'}
                onClick={() => setBreakdownTab('regions')}
              >
                Cities
              </SegmentedBtn>
              <SegmentedBtn
                type="button"
                $active={breakdownTab === 'promos'}
                onClick={() => setBreakdownTab('promos')}
              >
                Promos
              </SegmentedBtn>
            </SegmentedGroup>
          </PanelHeader>

          {renderBreakdownContent()}
        </PanelCard>
      </InsightsGrid>

      {/* Operational Health Row: Customers & Live Inventory */}
      <HealthGrid>
        <PanelCard>
          <Box padding={4}>
            <Flex justifyContent="space-between" alignItems="center" marginBottom={3} gap={2} wrap="wrap">
              <Flex alignItems="center" gap={3}>
                <ToneIconBox $tone="secondary">
                  <User />
                </ToneIconBox>
                <Box>
                  <Typography variant="delta" fontWeight="bold">
                    Customer Insights
                  </Typography>
                  <Box>
                    <Typography variant="pi" textColor="neutral600">
                      Buyer retention &amp; new registrations
                    </Typography>
                  </Box>
                </Box>
              </Flex>
              <StatusPill tone="secondary" compact>
                {formatPercent(customers.repeatRate || 0)} Repeat
              </StatusPill>
            </Flex>

            <Flex gap={3} wrap="wrap">
              <HealthMiniStat>
                <Typography variant="pi" textColor="neutral600">
                  Unique Buyers
                </Typography>
                <Box marginTop={1}>
                  <Typography variant="delta" fontWeight="bold">
                    {formatNumber(customers.uniqueBuyers || 0)}
                  </Typography>
                </Box>
              </HealthMiniStat>

              <HealthMiniStat>
                <Typography variant="pi" textColor="neutral600">
                  Repeat Buyers
                </Typography>
                <Box marginTop={1}>
                  <Typography variant="delta" fontWeight="bold" textColor="success700">
                    {formatNumber(customers.repeatBuyers || 0)}
                  </Typography>
                </Box>
              </HealthMiniStat>

              <HealthMiniStat>
                <Typography variant="pi" textColor="neutral600">
                  New Signups
                </Typography>
                <Box marginTop={1}>
                  <Typography variant="delta" fontWeight="bold" textColor="primary600">
                    +{formatNumber(customers.newUsersInPeriod || 0)}
                  </Typography>
                </Box>
              </HealthMiniStat>

              <HealthMiniStat>
                <Typography variant="pi" textColor="neutral600">
                  Total Users
                </Typography>
                <Box marginTop={1}>
                  <Typography variant="delta" fontWeight="bold">
                    {formatNumber(customers.totalRegisteredUsers || 0)}
                  </Typography>
                </Box>
              </HealthMiniStat>
            </Flex>
          </Box>
        </PanelCard>

        <PanelCard>
          <Box padding={4}>
            <Flex justifyContent="space-between" alignItems="center" marginBottom={3} gap={2} wrap="wrap">
              <Flex alignItems="center" gap={3}>
                <ToneIconBox $tone={inventory?.outOfStockSkus > 0 ? 'warning' : 'success'}>
                  <Archive />
                </ToneIconBox>
                <Box>
                  <Typography variant="delta" fontWeight="bold">
                    Live Inventory Health
                  </Typography>
                  <Box>
                    <Typography variant="pi" textColor="neutral600">
                      Current stock status across catalog SKUs
                    </Typography>
                  </Box>
                </Box>
              </Flex>

              <Button
                variant="tertiary"
                size="S"
                endIcon={<ArrowRight />}
                onClick={() => navigate('/plugins/strapi-5-plugin-import/stock')}
              >
                Manage Stock
              </Button>
            </Flex>

            {inventory ? (
              <Flex gap={3} wrap="wrap">
                <HealthMiniStat>
                  <Typography variant="pi" textColor="neutral600">
                    Products / SKUs
                  </Typography>
                  <Box marginTop={1}>
                    <Typography variant="delta" fontWeight="bold">
                      {formatNumber(inventory.totalProducts)} / {formatNumber(inventory.totalSkus)}
                    </Typography>
                  </Box>
                </HealthMiniStat>

                <HealthMiniStat>
                  <Typography variant="pi" textColor="neutral600">
                    Total Units
                  </Typography>
                  <Box marginTop={1}>
                    <Typography variant="delta" fontWeight="bold" textColor="success700">
                      {formatNumber(inventory.totalUnits)}
                    </Typography>
                  </Box>
                </HealthMiniStat>

                <HealthMiniStat>
                  <Typography variant="pi" textColor="neutral600">
                    Low Stock (&le;{inventory.lowStockThreshold})
                  </Typography>
                  <Box marginTop={1}>
                    <Typography
                      variant="delta"
                      fontWeight="bold"
                      textColor={inventory.lowStockSkus > 0 ? 'warning700' : 'neutral700'}
                    >
                      {formatNumber(inventory.lowStockSkus)}
                    </Typography>
                  </Box>
                </HealthMiniStat>

                <HealthMiniStat>
                  <Typography variant="pi" textColor="neutral600">
                    Out of Stock
                  </Typography>
                  <Box marginTop={1}>
                    <Typography
                      variant="delta"
                      fontWeight="bold"
                      textColor={inventory.outOfStockSkus > 0 ? 'danger600' : 'neutral700'}
                    >
                      {formatNumber(inventory.outOfStockSkus)}
                    </Typography>
                  </Box>
                </HealthMiniStat>
              </Flex>
            ) : (
              <Flex alignItems="center" gap={2} paddingTop={2}>
                <Store width={16} height={16} />
                <Typography variant="pi" textColor="neutral600">
                  Inventory snapshot is currently unavailable.
                </Typography>
              </Flex>
            )}
          </Box>
        </PanelCard>
      </HealthGrid>
    </>
  );
};
