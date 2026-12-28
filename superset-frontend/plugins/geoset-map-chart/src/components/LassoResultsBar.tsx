/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { styled } from '@superset-ui/core';
import type { GeoJsonFeature } from '../types';
import type { Coordinate } from '../utils/measureDistance';
import { calculateLassoArea } from '../utils/lassoSelection';
import { CloseIcon } from './icons';
import LassoExportMenu from './LassoExportMenu';

export interface LassoResultsBarProps {
  features: GeoJsonFeature[];
  lassoPolygon?: Coordinate[] | null;
  onClear: () => void;
  anchorPosition?: { x: number; y: number } | null;
  containerWidth?: number;
  containerHeight?: number;
  exportColumns?: string[];
}

const CONTROL_MARGIN = 12;
const TOP_OFFSET = 32 + CONTROL_MARGIN + 8;

const BarContainer = styled.div<{ $anchorX?: number; $anchorY?: number }>`
  position: absolute;
  ${({ $anchorX, $anchorY }) =>
    $anchorX != null && $anchorY != null
      ? `left: ${$anchorX}px; top: ${$anchorY}px;`
      : `left: ${CONTROL_MARGIN}px; top: ${TOP_OFFSET}px;`}
  z-index: 20;
  pointer-events: auto;
`;

const BarContent = styled.div(
  ({ theme }) => `
  display: flex;
  flex-direction: column;
  padding: 10px 8px 10px 16px;
  background: ${theme.colorBgElevated};
  border: 1px solid ${theme.colorBorderSecondary};
  border-radius: 6px;
  box-shadow: 0 2px 8px ${theme.colorText}1F;
  white-space: nowrap;
`,
);

const TopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const CountLabel = styled.span(
  ({ theme }) => `
  font-size: 15px;
  font-weight: 700;
  color: ${theme.colorText};
  margin-right: 4px;
`,
);

const AreaLabel = styled.span(
  ({ theme }) => `
  font-size: 12px;
  font-weight: 400;
  color: ${theme.colorTextSecondary};
  padding-top: 2px;
`,
);

const IconButton = styled.button(
  ({ theme }) => `
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: ${theme.colorTextSecondary};

  &:hover {
    background: ${theme.colorBgTextHover};
    color: ${theme.colorText};
  }
`,
);

const LassoResultsBar = ({
  features,
  lassoPolygon,
  onClear,
  anchorPosition,
  containerWidth,
  containerHeight,
  exportColumns,
}: LassoResultsBarProps) => {
  const count = features.length;
  const areaText = useMemo(
    () => (lassoPolygon ? calculateLassoArea(lassoPolygon) : null),
    [lassoPolygon],
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const [clampedPos, setClampedPos] = useState(anchorPosition);

  useLayoutEffect(() => {
    if (!anchorPosition || !containerRef.current) {
      setClampedPos(anchorPosition);
      return;
    }
    const el = containerRef.current;
    const barW = el.offsetWidth;
    const barH = el.offsetHeight;
    const maxW = containerWidth ?? Infinity;
    const maxH = containerHeight ?? Infinity;
    const pad = 8;
    const x = Math.max(pad, Math.min(anchorPosition.x, maxW - barW - pad));
    const y = Math.max(pad, Math.min(anchorPosition.y, maxH - barH - pad));
    setClampedPos({ x, y });
  }, [anchorPosition, containerWidth, containerHeight, count]);

  if (count === 0 && !lassoPolygon) return null;

  return (
    <BarContainer
      ref={containerRef}
      $anchorX={clampedPos?.x}
      $anchorY={clampedPos?.y}
    >
      <BarContent>
        <TopRow>
          <CountLabel>{count} Items Selected</CountLabel>
          {count > 0 && (
            <LassoExportMenu
              features={features}
              exportColumns={exportColumns}
            />
          )}
          <IconButton onClick={onClear} aria-label="Clear selection">
            <CloseIcon />
          </IconButton>
        </TopRow>
        {areaText && <AreaLabel>Area: {areaText}</AreaLabel>}
      </BarContent>
    </BarContainer>
  );
};

export default memo(LassoResultsBar);
