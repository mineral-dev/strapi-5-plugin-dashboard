import { Box, Flex, Typography } from '@strapi/design-system';
import { ArrowDown, ArrowUp, Check, Duplicate, Minus } from '@strapi/icons';
import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { copyToClipboard } from '../utils/format';

const pulse = keyframes`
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

const shimmer = keyframes`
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

export const DashboardContainer = styled(Box)`
  width: 100%;
  padding: 28px 32px 48px;

  @media (max-width: 960px) {
    padding: 20px 16px 36px;
  }
`;

export const HeaderDivider = styled(Box)`
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  padding-bottom: 20px;
  margin-bottom: 20px;
`;

export const PanelCard = styled(Box)`
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
`;

export const PanelHeader = styled(Flex)`
  padding: 16px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
  gap: 12px;
  flex-wrap: wrap;
`;

export const ToolbarCard = styled(Box)`
  width: 100%;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  border-radius: 10px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
`;

export const KpiGrid = styled.div`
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

export const StatusStripGrid = styled.div`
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

export const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2.05fr) minmax(0, 1fr);
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 1180px) {
    grid-template-columns: 1fr;
  }
`;

export const InsightsGrid = styled.div`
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

export const HealthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

export const KpiCardShell = styled.div`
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
      if ($tone === 'success') return theme.colors.success500;
      if ($tone === 'warning') return theme.colors.warning500;
      if ($tone === 'danger') return theme.colors.danger500;
      if ($tone === 'alternative') return theme.colors.alternative500;
      if ($tone === 'secondary') return theme.colors.secondary500;
      return theme.colors.primary600;
    }};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.neutral300};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }
`;

export const ToneIconBox = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: ${({ theme, $tone }) => {
    if ($tone === 'success') return theme.colors.success100;
    if ($tone === 'warning') return theme.colors.warning100;
    if ($tone === 'danger') return theme.colors.danger100;
    if ($tone === 'alternative') return theme.colors.alternative100;
    if ($tone === 'secondary') return theme.colors.secondary100;
    if ($tone === 'neutral') return theme.colors.neutral150;
    return theme.colors.primary100;
  }};
  color: ${({ theme, $tone }) => {
    if ($tone === 'success') return theme.colors.success700;
    if ($tone === 'warning') return theme.colors.warning700;
    if ($tone === 'danger') return theme.colors.danger700;
    if ($tone === 'alternative') return theme.colors.alternative700;
    if ($tone === 'secondary') return theme.colors.secondary700;
    if ($tone === 'neutral') return theme.colors.neutral700;
    return theme.colors.primary600;
  }};

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const KpiValueText = styled(Typography)`
  font-size: 2.2rem;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

export const StatusTileButton = styled.button`
  text-align: left;
  width: 100%;
  background: ${({ theme, $active, $tone }) => {
    if (!$active) return theme.colors.neutral0;
    if ($tone === 'success') return theme.colors.success100;
    if ($tone === 'warning') return theme.colors.warning100;
    if ($tone === 'danger') return theme.colors.danger100;
    if ($tone === 'alternative') return theme.colors.alternative100;
    if ($tone === 'primary') return theme.colors.primary100;
    return theme.colors.neutral150;
  }};
  border: 1.5px solid
    ${({ theme, $active, $tone }) => {
      if (!$active) return theme.colors.neutral150;
      if ($tone === 'success') return theme.colors.success500;
      if ($tone === 'warning') return theme.colors.warning500;
      if ($tone === 'danger') return theme.colors.danger500;
      if ($tone === 'alternative') return theme.colors.alternative500;
      if ($tone === 'primary') return theme.colors.primary600;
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

const DeltaChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${({ theme, $state }) => {
    if ($state === 'positive') return theme.colors.success100;
    if ($state === 'negative') return theme.colors.danger100;
    return theme.colors.neutral150;
  }};
  color: ${({ theme, $state }) => {
    if ($state === 'positive') return theme.colors.success700;
    if ($state === 'negative') return theme.colors.danger700;
    return theme.colors.neutral600;
  }};

  svg {
    width: 10px;
    height: 10px;
  }
`;

export const DeltaBadge = ({ delta, invert = false, suffix = '%' }) => {
  if (!delta) return null;
  const pct = Number(delta.percentChange ?? 0);
  const trend = delta.trend || 'flat';

  let state = 'flat';
  if (trend === 'up') state = invert ? 'negative' : 'positive';
  else if (trend === 'down') state = invert ? 'positive' : 'negative';

  const formatted = `${pct > 0 ? '+' : ''}${pct.toFixed(1)}${suffix}`;

  return (
    <DeltaChip $state={state} title={`Previous period: ${delta.previous}`}>
      {trend === 'up' && <ArrowUp />}
      {trend === 'down' && <ArrowDown />}
      {trend === 'flat' && <Minus />}
      <span>{formatted}</span>
    </DeltaChip>
  );
};

const TonePill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: ${({ $compact }) => ($compact ? '2px 8px' : '3px 10px')};
  border-radius: 999px;
  font-size: ${({ $compact }) => ($compact ? '1.1rem' : '1.15rem')};
  font-weight: 700;
  white-space: nowrap;
  background: ${({ theme, $tone }) => {
    if ($tone === 'success') return theme.colors.success100;
    if ($tone === 'warning') return theme.colors.warning100;
    if ($tone === 'danger') return theme.colors.danger100;
    if ($tone === 'primary') return theme.colors.primary100;
    if ($tone === 'alternative') return theme.colors.alternative100;
    if ($tone === 'secondary') return theme.colors.secondary100;
    return theme.colors.neutral150;
  }};
  color: ${({ theme, $tone }) => {
    if ($tone === 'success') return theme.colors.success700;
    if ($tone === 'warning') return theme.colors.warning700;
    if ($tone === 'danger') return theme.colors.danger700;
    if ($tone === 'primary') return theme.colors.primary700;
    if ($tone === 'alternative') return theme.colors.alternative700;
    if ($tone === 'secondary') return theme.colors.secondary700;
    return theme.colors.neutral700;
  }};
  border: 1px solid
    ${({ theme, $tone }) => {
      if ($tone === 'success') return theme.colors.success200;
      if ($tone === 'warning') return theme.colors.warning200;
      if ($tone === 'danger') return theme.colors.danger200;
      if ($tone === 'primary') return theme.colors.primary200;
      if ($tone === 'alternative') return theme.colors.alternative200;
      if ($tone === 'secondary') return theme.colors.secondary200;
      return theme.colors.neutral200;
    }};
`;

const PillDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
`;

export const StatusPill = ({ tone = 'neutral', dot = false, compact = false, children }) => (
  <TonePill $tone={tone} $compact={compact}>
    {dot && <PillDot />}
    <span>{children}</span>
  </TonePill>
);

const LivePill = styled.span`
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

const PulseDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.success600};
  animation: ${pulse} 2s infinite;
`;

export const LiveBadge = ({ label = 'LIVE' }) => (
  <LivePill>
    <PulseDot />
    <span>{label}</span>
  </LivePill>
);

export const SegmentedGroup = styled.div`
  display: inline-flex;
  padding: 3px;
  border-radius: 7px;
  background: ${({ theme }) => theme.colors.neutral100};
  border: 1px solid ${({ theme }) => theme.colors.neutral200};
  flex-wrap: wrap;
`;

export const SegmentedBtn = styled.button`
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
  background: ${({ theme, $active }) => ($active ? theme.colors.neutral0 : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.primary600 : theme.colors.neutral600)};
  box-shadow: ${({ $active }) => ($active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none')};

  &:hover {
    color: ${({ theme, $active }) => ($active ? theme.colors.primary600 : theme.colors.neutral800)};
  }

  svg {
    width: 13px;
    height: 13px;
  }
`;

export const PresetBtn = styled.button`
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.colors.primary600 : theme.colors.neutral200)};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primary100 : theme.colors.neutral0};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primary700 : theme.colors.neutral700};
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

export const ProgressTrack = styled.div`
  width: 100%;
  height: ${({ $height }) => $height || '6px'};
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.neutral150};
  overflow: hidden;
`;

export const ProgressFill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${Math.max(0, Math.min(100, Number($pct) || 0))}%`};
  border-radius: 999px;
  transition: width 0.3s ease;
  background: ${({ theme, $tone, $color }) => {
    if ($color) return $color;
    if ($tone === 'success') return theme.colors.success500;
    if ($tone === 'warning') return theme.colors.warning500;
    if ($tone === 'danger') return theme.colors.danger500;
    if ($tone === 'alternative') return theme.colors.alternative500;
    if ($tone === 'secondary') return theme.colors.secondary500;
    return theme.colors.primary600;
  }};
`;

export const RankBadge = styled.span`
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

const CopyBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid
    ${({ theme, $copied }) => ($copied ? theme.colors.success200 : theme.colors.neutral200)};
  background: ${({ theme, $copied }) =>
    $copied ? theme.colors.success100 : theme.colors.neutral100};
  color: ${({ theme, $copied }) =>
    $copied ? theme.colors.success700 : theme.colors.neutral800};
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

export const CopyableCode = ({ value, displayValue, title = 'Copy' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <CopyBtn
      type="button"
      $copied={copied}
      onClick={handleCopy}
      title={copied ? 'Copied!' : `${title}: ${value}`}
    >
      <span>{copied ? 'Copied' : displayValue || value}</span>
      {copied ? <Check /> : <Duplicate />}
    </CopyBtn>
  );
};

export const SkeletonBlock = styled.div`
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '20px'};
  border-radius: ${({ $radius }) => $radius || '6px'};
  background: ${({ theme }) => theme.colors.neutral150};
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;

export const EmptyStateBox = styled(Flex)`
  padding: 36px 20px;
  text-align: center;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.neutral500};
`;
