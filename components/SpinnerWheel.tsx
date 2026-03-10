import React from 'react';
import { StyleSheet, View, Platform, Animated, Image } from 'react-native';
import Svg, { Path, G, Text as SvgText, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const RING_IMAGE = require('../assets/ring.png');
import { getSegmentAngles } from '../utils/wheelMath';
import { COLORS } from '../constants/colors';
import { FONTS } from '../constants/typography';

const WHEEL_SIZE = 300;
const RADIUS = WHEEL_SIZE / 2;
const STROKE_WIDTH = 2;
const RIM_WIDTH = 10;
const HUB_RADIUS = 22;
/** Pie outer diameter; ring matches this so they align */
const PIE_DIAMETER = 2.1 * (RADIUS - RIM_WIDTH);
const RING_INSET = (WHEEL_SIZE - PIE_DIAMETER) / 2;

/**
 * Draws a segment (pie slice) from startAngle to endAngle (degrees, clockwise from top).
 * Uses inner radius for the hub so segments don't overlap the center.
 */
function segmentPath(startAngle: number, endAngle: number, innerRadius = HUB_RADIUS): string {
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const outer = RADIUS - RIM_WIDTH;
  const x1 = RADIUS + outer * Math.cos(startRad);
  const y1 = RADIUS + outer * Math.sin(startRad);
  const x2 = RADIUS + outer * Math.cos(endRad);
  const y2 = RADIUS + outer * Math.sin(endRad);
  const xi1 = RADIUS + innerRadius * Math.cos(startRad);
  const yi1 = RADIUS + innerRadius * Math.sin(startRad);
  const xi2 = RADIUS + innerRadius * Math.cos(endRad);
  const yi2 = RADIUS + innerRadius * Math.sin(endRad);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${xi1} ${yi1} L ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${innerRadius} ${innerRadius} 0 ${large} 0 ${xi1} ${yi1} Z`;
}

function getLabelPosition(midAngle: number): { x: number; y: number } {
  const rad = ((midAngle - 90) * Math.PI) / 180;
  const r = HUB_RADIUS + (RADIUS - RIM_WIDTH - HUB_RADIUS) * 0.6;
  return {
    x: RADIUS + r * Math.cos(rad),
    y: RADIUS + r * Math.sin(rad),
  };
}

// Web: use React Native Animated (no Reanimated)
function SpinnerWheelWeb({
  options,
  rotationAnim,
}: {
  options: string[];
  rotationAnim: Animated.Value;
}) {
  const segmentAngles = getSegmentAngles(options.length);
  const wheelColors = COLORS.wheel;

  const rotate = rotationAnim.interpolate({
    inputRange: [0, 360 * 100],
    outputRange: ['0deg', '36000deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.wheelWrapper}>
        <Animated.View style={[styles.wheel, { transform: [{ rotate }] }]}>
          <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
            <G>
              {segmentAngles.map((seg, i) => (
                <Path
                  key={i}
                  d={segmentPath(seg.startAngle, seg.endAngle)}
                  fill={wheelColors[i % wheelColors.length]}
                  stroke={COLORS.border}
                  strokeWidth={STROKE_WIDTH}
                />
              ))}
              {segmentAngles.map((seg, i) => {
                const pos = getLabelPosition(seg.midAngle);
                const label = options[seg.index] ?? '';
                const truncated = label.length > 8 ? label.slice(0, 7) + '…' : label;
                return (
                  <SvgText
                    key={`label-${i}`}
                    x={pos.x}
                    y={pos.y}
                    fontFamily={FONTS.wheel}
                    fill={COLORS.text}
                    fontSize={15}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {truncated.toUpperCase()}
                  </SvgText>
                );
              })}
            </G>
          </Svg>
          <Image
            source={RING_IMAGE}
            style={styles.ringImage}
            resizeMode="contain"
          />
        </Animated.View>
        <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} style={styles.wheelSvgOverlay}>
          <Circle
            cx={RADIUS}
            cy={RADIUS}
            r={HUB_RADIUS}
            fill="#2D3436"
            stroke="#1a1d1e"
            strokeWidth={3}
          />
        </Svg>
        <View style={styles.pointer} pointerEvents="none">
          <Svg width={36} height={40} viewBox="0 0 36 40" style={styles.pointerSvg}>
            <Defs>
              <LinearGradient id="pointerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FF6B6B" />
                <Stop offset="100%" stopColor="#c0392b" />
              </LinearGradient>
            </Defs>
            <Path
              d="M18 2 L34 36 L22 36 L22 40 L14 40 L14 36 L2 36 Z"
              fill="url(#pointerGrad)"
              stroke="#2D3436"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </View>
    </View>
  );
}

// Native: use Reanimated
function SpinnerWheelNative({
  options,
  rotation,
}: {
  options: string[];
  rotation: { value: number };
}) {
  const AnimatedRN = require('react-native-reanimated').default;
  const useAnimatedStyle = require('react-native-reanimated').useAnimatedStyle;
  const segmentAngles = getSegmentAngles(options.length);
  const wheelColors = COLORS.wheel;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.wheelWrapper}>
        <AnimatedRN.View style={[styles.wheel, animatedStyle]}>
          <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
            <G>
              {segmentAngles.map((seg, i) => (
                <Path
                  key={i}
                  d={segmentPath(seg.startAngle, seg.endAngle)}
                  fill={wheelColors[i % wheelColors.length]}
                  stroke={COLORS.border}
                  strokeWidth={STROKE_WIDTH}
                />
              ))}
              {segmentAngles.map((seg, i) => {
                const pos = getLabelPosition(seg.midAngle);
                const label = options[seg.index] ?? '';
                const truncated = label.length > 8 ? label.slice(0, 7) + '…' : label;
                return (
                  <SvgText
                    key={`label-${i}`}
                    x={pos.x}
                    y={pos.y}
                    fontFamily={FONTS.wheel}
                    fill={COLORS.text}
                    fontSize={15}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {truncated.toUpperCase()}
                  </SvgText>
                );
              })}
            </G>
          </Svg>
          <Image
            source={RING_IMAGE}
            style={styles.ringImage}
            resizeMode="contain"
          />
        </AnimatedRN.View>
        <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} style={styles.wheelSvgOverlay}>
          <Circle
            cx={RADIUS}
            cy={RADIUS}
            r={HUB_RADIUS}
            fill="#2D3436"
            stroke="#1a1d1e"
            strokeWidth={3}
          />
        </Svg>
        <View style={styles.pointer} pointerEvents="none">
          <Svg width={36} height={40} viewBox="0 0 36 40" style={styles.pointerSvg}>
            <Defs>
              <LinearGradient id="pointerGradNative" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FF6B6B" />
                <Stop offset="100%" stopColor="#c0392b" />
              </LinearGradient>
            </Defs>
            <Path
              d="M18 2 L34 36 L22 36 L22 40 L14 40 L14 36 L2 36 Z"
              fill="url(#pointerGradNative)"
              stroke="#2D3436"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </View>
    </View>
  );
}

export interface SpinnerWheelPropsWeb {
  options: string[];
  rotationAnim: Animated.Value;
  rotation?: never;
}

export interface SpinnerWheelPropsNative {
  options: string[];
  rotation: { value: number };
  rotationAnim?: never;
}

export function SpinnerWheel(
  props: SpinnerWheelPropsWeb | SpinnerWheelPropsNative
) {
  if (Platform.OS === 'web' && 'rotationAnim' in props && props.rotationAnim) {
    return <SpinnerWheelWeb options={props.options} rotationAnim={props.rotationAnim} />;
  }
  if ('rotation' in props && props.rotation) {
    return <SpinnerWheelNative options={props.options} rotation={props.rotation} />;
  }
  return null;
}

const POINTER_W = 36;
const POINTER_H = 40;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelWrapper: {
    position: 'relative',
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  ringImage: {
    position: 'absolute',
    top: RING_INSET,
    left: RING_INSET,
    width: PIE_DIAMETER,
    height: PIE_DIAMETER,
    pointerEvents: 'none',
  },
  wheelSvgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    pointerEvents: 'none',
  },
  pointer: {
    position: 'absolute',
    top: -6,
    left: (WHEEL_SIZE - POINTER_W) / 2,
    width: POINTER_W,
    height: POINTER_H,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  pointerSvg: {
    width: POINTER_W,
    height: POINTER_H,
  },
});
