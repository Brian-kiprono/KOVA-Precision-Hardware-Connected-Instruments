export interface NavLinkItem {
  label: string;
  to: string;
  hasMegaMenu?: boolean;
}

export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { label: 'Products', to: '/products', hasMegaMenu: true },
  { label: 'Compare', to: '/compare' },
  { label: 'Technology', to: '/technology' },
  { label: 'Our Story', to: '/about' },
  { label: 'Support', to: '/support' },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Hardware',
    links: [
      { label: 'Kova One', to: '/products/kova-one' },
      { label: 'Kova Studio 15', to: '/products/kova-studio-15' },
      { label: 'Kova Chrono', to: '/products/kova-chrono' },
      { label: 'Kova Acoustic H1', to: '/products/kova-acoustic-h1' },
      { label: 'Compare Models', to: '/compare' },
    ],
  },
  {
    title: 'Engineering',
    links: [
      { label: 'Technology Overview', to: '/technology' },
      { label: 'All Products', to: '/products' },
      { label: 'Material Standards', to: '/about#materials' },
      { label: 'Repairability', to: '/about#sustainability' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Our Story', to: '/about' },
      { label: 'Design Principles', to: '/about#principles' },
      { label: 'Support Center', to: '/support' },
      { label: 'Warranty & Service', to: '/support#warranty' },
    ],
  },
];
