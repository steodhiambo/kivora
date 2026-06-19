import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ children, size = 20, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Icons = {
  dashboard: (props: IconProps) => (
    <Icon {...props}>
      <rect x="3" y="3" width="8" height="8.5" rx="1.5" />
      <rect x="13" y="3" width="8" height="4" rx="1.5" />
      <rect x="3" y="13.5" width="8" height="7.5" rx="1.5" />
      <rect x="13" y="9" width="8" height="12" rx="1.5" />
    </Icon>
  ),

  properties: (props: IconProps) => (
    <Icon {...props}>
      <path d="M3 21V9l9-7 9 7v12" />
      <path d="M9 21V15h6v6" />
    </Icon>
  ),

  units: (props: IconProps) => (
    <Icon {...props}>
      <rect x="4" y="3" width="16" height="4.5" rx="1" />
      <rect x="4" y="9.75" width="16" height="4.5" rx="1" />
      <rect x="4" y="16.5" width="16" height="4.5" rx="1" />
    </Icon>
  ),

  tenants: (props: IconProps) => (
    <Icon {...props}>
      <circle cx="8" cy="7" r="3" />
      <path d="M3 21v-2a5 5 0 0 1 5-5" />
      <circle cx="16" cy="7" r="3" />
      <path d="M13 21v-2a5 5 0 0 1 5-5" />
    </Icon>
  ),

  bills: (props: IconProps) => (
    <Icon {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </Icon>
  ),

  payments: (props: IconProps) => (
    <Icon {...props}>
      <rect x="2" y="6" width="20" height="14" rx="2" />
      <circle cx="12" cy="13" r="3" />
      <path d="M2 10h20" />
      <path d="M9 13l2 2 4-4" />
    </Icon>
  ),

  maintenance: (props: IconProps) => (
    <Icon {...props}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a1 1 0 0 0 0-1.4l-1.6-1.6a1 1 0 0 0-1.4 0l-3.8 3.8z" />
      <path d="M9.5 14.5L3 21" />
      <path d="M12.5 5.5l-5 5" />
    </Icon>
  ),

  reports: (props: IconProps) => (
    <Icon {...props}>
      <path d="M4 20h16" />
      <path d="M6 16V10" />
      <path d="M10 16V6" />
      <path d="M14 16v-4" />
      <path d="M18 16V8" />
    </Icon>
  ),

  trendingUp: (props: IconProps) => (
    <Icon {...props}>
      <path d="M22 7l-7.5 7.5-4-4L2 19" />
      <path d="M16 7h6v6" />
    </Icon>
  ),

  cash: (props: IconProps) => (
    <Icon {...props}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M2 9h20" />
    </Icon>
  ),

  hourglass: (props: IconProps) => (
    <Icon {...props}>
      <path d="M5 3h14" />
      <path d="M5 21h14" />
      <path d="M7 3v4a5 5 0 0 0 2.5 4.3L10 12l-.5.7A5 5 0 0 0 7 17v4" />
      <path d="M17 3v4a5 5 0 0 1-2.5 4.3L14 12l.5.7A5 5 0 0 1 17 17v4" />
    </Icon>
  ),

  percent: (props: IconProps) => (
    <Icon {...props}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M18 6L6 18" />
    </Icon>
  ),

  buildingCheck: (props: IconProps) => (
    <Icon {...props}>
      <path d="M3 21V9l6-5 6 5v12" />
      <path d="M15 15h2a2 2 0 0 1 2 2v4" />
      <path d="M7 21v-6h4v6" />
      <path d="M19 18l2 2 3-3" />
    </Icon>
  ),

  doorOpen: (props: IconProps) => (
    <Icon {...props}>
      <path d="M3 21h18" />
      <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
      <path d="M14 9v6" />
      <path d="M10 12h6" />
    </Icon>
  ),

  wrench: (props: IconProps) => (
    <Icon {...props}>
      <path d="M10 14L3 21" />
      <path d="M21 6a4 4 0 0 0-6.3-3.2l-4.2 4.2 3.5 3.5 4.2-4.2A4 4 0 0 0 21 6z" />
      <path d="M12.5 12.5L14 14" />
    </Icon>
  ),

  alert: (props: IconProps) => (
    <Icon {...props}>
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
      <path d="M12 8v4" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" stroke="none" />
    </Icon>
  ),

  arrowUp: (props: IconProps) => (
    <Icon {...props}>
      <path d="M12 19V5" />
      <path d="M5 12l7-7 7 7" />
    </Icon>
  ),

  check: (props: IconProps) => (
    <Icon {...props}>
      <path d="M20 6L9 17l-5-5" />
    </Icon>
  ),

  search: (props: IconProps) => (
    <Icon {...props}>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="M21 21l-5.2-5.2" />
    </Icon>
  ),

  packages: (props: IconProps) => (
    <Icon {...props}>
      <rect x="3" y="3" width="18" height="6" rx="1" />
      <rect x="5" y="12" width="14" height="4" rx="0.5" />
      <rect x="7" y="19" width="10" height="3" rx="0.5" />
    </Icon>
  ),

  vouchers: (props: IconProps) => (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
      <circle cx="12" cy="12" r="2" />
      <path d="M16 12h5" />
    </Icon>
  ),

  portal: (props: IconProps) => (
    <Icon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
    </Icon>
  ),

  settings: (props: IconProps) => (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2" />
      <path d="M12 21v2" />
      <path d="M4.22 4.22l1.42 1.42" />
      <path d="M18.36 18.36l1.42 1.42" />
      <path d="M1 12h2" />
      <path d="M21 12h2" />
      <path d="M4.22 19.78l1.42-1.42" />
      <path d="M18.36 5.64l1.42-1.42" />
    </Icon>
  ),
};

export type IconName = keyof typeof Icons;

export function IconByName({ name, ...props }: IconProps & { name: IconName }) {
  const Component = Icons[name];
  if (!Component) return null;
  return <Component {...props} />;
}
