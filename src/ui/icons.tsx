import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { ICON_STROKE } from './theme';

type IconProps = {
  size?: number;
  color: string;
  /** Only the torch uses a fill, to show it is on. */
  fill?: string;
};

/**
 * The app's icon set: Lucide-style outlines transcribed from the design handoff, drawn with
 * react-native-svg (already a dependency) so there is no icon font to load or ship. Icons are
 * decorative — the control they sit in carries the accessible label.
 */
function Icon({ size = 20, children }: { size?: number; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no">
      {children}
    </Svg>
  );
}

const round = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function HistoryIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={ICON_STROKE} />
      <Path d="M12 8V12L15 14" stroke={color} strokeWidth={ICON_STROKE} {...round} />
    </Icon>
  );
}

export function ChevronLeftIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M15 6L9 12L15 18" stroke={color} strokeWidth={ICON_STROKE} {...round} />
    </Icon>
  );
}

export function ChevronRightIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M9 6L15 12L9 18" stroke={color} strokeWidth={ICON_STROKE} {...round} />
    </Icon>
  );
}

export function ChevronDownIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth={ICON_STROKE} {...round} />
    </Icon>
  );
}

export function CloseIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M6 6L18 18M18 6L6 18" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Icon>
  );
}

export function TorchIcon({ size, color, fill = 'none' }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M13 3L6 14H11L10 21L18 10H13L13 3Z" stroke={color} strokeWidth={2.25} strokeLinejoin="round" fill={fill} />
    </Icon>
  );
}

export function BarcodeScanIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M3 8V4.5C3 3.67 3.67 3 4.5 3H8" stroke={color} strokeWidth={ICON_STROKE} {...round} />
      <Path d="M16 3H19.5C20.33 3 21 3.67 21 4.5V8" stroke={color} strokeWidth={ICON_STROKE} {...round} />
      <Path d="M21 16V19.5C21 20.33 20.33 21 19.5 21H16" stroke={color} strokeWidth={ICON_STROKE} {...round} />
      <Path d="M8 21H4.5C3.67 21 3 20.33 3 19.5V16" stroke={color} strokeWidth={ICON_STROKE} {...round} />
      <Line x1={9} y1={9} x2={9} y2={15} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
      <Line x1={12} y1={9} x2={12} y2={15} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
      <Line x1={15} y1={9} x2={15} y2={15} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
    </Icon>
  );
}

export function CameraIcon({ size, color }: IconProps) {
  return (
    <Icon size={size}>
      <Rect x={3} y={7} width={18} height={12} rx={3} stroke={color} strokeWidth={ICON_STROKE} />
      <Rect x={8.5} y={4} width={5} height={3} rx={1} stroke={color} strokeWidth={ICON_STROKE} />
      <Circle cx={12} cy={13} r={3.4} stroke={color} strokeWidth={ICON_STROKE} />
    </Icon>
  );
}

export function CheckCircleIcon({ size = 16, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.5} />
      <Path d="M8 12.3L10.6 15L16 9.2" stroke={color} strokeWidth={2.5} {...round} />
    </Icon>
  );
}

export function InfoCircleIcon({ size = 16, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.5} />
      <Line x1={12} y1={11} x2={12} y2={16} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={12} cy={8} r={0.6} fill={color} stroke={color} />
    </Icon>
  );
}

export function AlertCircleIcon({ size = 30, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.25} />
      <Line x1={12} y1={8} x2={12} y2={13} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
      <Circle cx={12} cy={16.3} r={0.6} fill={color} stroke={color} />
    </Icon>
  );
}

export function MinusCircleIcon({ size = 15, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.5} />
      <Line x1={8} y1={12} x2={16} y2={12} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Icon>
  );
}

export function SearchIcon({ size = 30, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={11} cy={11} r={7} stroke={color} strokeWidth={2.25} />
      <Line x1={20} y1={20} x2={16.2} y2={16.2} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
    </Icon>
  );
}

export function DocumentIcon({ size = 30, color }: IconProps) {
  return (
    <Icon size={size}>
      <Rect x={5} y={3} width={14} height={18} rx={2} stroke={color} strokeWidth={2.25} />
      <Line x1={8} y1={8} x2={16} y2={8} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
      <Line x1={8} y1={12} x2={16} y2={12} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
      <Line x1={8} y1={16} x2={12} y2={16} stroke={color} strokeWidth={2.25} strokeLinecap="round" />
    </Icon>
  );
}

export function ClockIcon({ size = 30, color }: IconProps) {
  return (
    <Icon size={size}>
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={2.25} />
      <Path d="M12 8V12L15 14" stroke={color} strokeWidth={2.25} {...round} />
    </Icon>
  );
}
