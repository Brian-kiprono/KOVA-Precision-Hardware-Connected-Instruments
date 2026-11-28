export interface FaqItem {
  id: string;
  category: 'Orders & Delivery' | 'Hardware & 3D' | 'Service & Repair' | 'Warranty';
  question: string;
  answer: string;
}

export interface SupportGuide {
  id: string;
  productName: string;
  productId: string;
  title: string;
  steps: string[];
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-warranty',
    category: 'Warranty',
    question: 'What is covered under the standard KOVA Two-Year Hardware Warranty?',
    answer:
      'Every KOVA instrument includes a 24-month limited hardware warranty covering manufacturing defects in materials, optics, planar drivers, and battery cells holding less than 80% of rated capacity within the coverage period.',
  },
  {
    id: 'faq-repair',
    category: 'Service & Repair',
    question: 'Can batteries and ear cushions be replaced without sending my device away?',
    answer:
      'Kova Acoustic H1 features tool-free magnetic lambskin cushions available separately. For Kova One, Kova Studio 15, and Kova Chrono, modular Torx fasteners allow same-day battery or display service at authorized KOVA workshops or via mail-in kits.',
  },
  {
    id: 'faq-checkout',
    category: 'Orders & Delivery',
    question: 'How does the demonstration shopping bag and checkout behave on this site?',
    answer:
      'Your shopping bag persists locally in your browser so you can configure finishes and compare totals. Checkout generates an immediate demonstration order confirmation without processing real payments or storing sensitive card details.',
  },
  {
    id: 'faq-lossless',
    category: 'Hardware & 3D',
    question: 'How do I enable 24-bit / 192 kHz lossless audio on Kova Acoustic H1?',
    answer:
      'Connect the included braided USB-C cable directly to Kova Studio 15 or Kova One. The onboard dual Kova A1 DAC automatically switches into bit-perfect wired mode while trickle-charging the headphones.',
  },
  {
    id: 'faq-calibration',
    category: 'Hardware & 3D',
    question: 'Are Kova Studio 15 displays factory calibrated before shipping?',
    answer:
      'Yes. Each Tandem OLED workstation panel is measured with a spectroradiometer prior to assembly and ships with an individual ICC profile targeting Delta-E < 0.6 in DCI-P3 and sRGB reference modes.',
  },
  {
    id: 'faq-water',
    category: 'Service & Repair',
    question: 'What is the water resistance rating for Kova One and Kova Chrono?',
    answer:
      'Kova One is sealed to IP68 dust and fresh-water immersion standards (1.5m for 30 minutes). Kova Chrono is pressure-tested to 10 ATM (100 meters) for open-water swimming and alpine weather.',
  },
];

export const TROUBLESHOOTING_GUIDES: SupportGuide[] = [
  {
    id: 'guide-one',
    productName: 'Kova One',
    productId: 'kova-one',
    title: 'Calibrating Periscope Focus & ProRAW Storage',
    steps: [
      'Open Camera Settings and verify Clean Sapphire Lens Alert is enabled.',
      'Select 50MP DNG 14-bit capture for high-contrast architectural scenes.',
      'Use USB 3.2 Gen 2 direct transfer to offload ProRAW bursts to Kova Studio 15 at up to 10 Gbps.',
    ],
  },
  {
    id: 'guide-studio',
    productName: 'Kova Studio 15',
    productId: 'kova-studio-15',
    title: 'Switching Reference Display Color Gamuts',
    steps: [
      'Press Fn + F9 to cycle between Native Tandem HDR, DCI-P3 D65, and sRGB IEC61966.',
      'Keep ambient brightness compensation disabled during grading sessions.',
      'Connect up to three external 6K monitors via the three Thunderbolt 5 ports.',
    ],
  },
  {
    id: 'guide-chrono',
    productName: 'Kova Chrono',
    productId: 'kova-chrono',
    title: 'Dual-Frequency GNSS Lock Before Trail Runs',
    steps: [
      'Select Outdoor Activity and allow 6 seconds under open sky for L1+L5 ephemeris lock.',
      'Ensure the knurled titanium crown is dry before deep water immersion.',
      'Enable Expedition Mode in Power Settings to extend continuous GPS tracking up to 120 hours.',
    ],
  },
  {
    id: 'guide-acoustic',
    productName: 'Kova Acoustic H1',
    productId: 'kova-acoustic-h1',
    title: 'Multipoint Pairing & Head-Tracking Reset',
    steps: [
      'Hold the rotary dial for 4 seconds until the white chassis indicator pulses twice to enter pairing mode.',
      'Double-tap the right anodized housing to re-center spatial audio gyro orientation.',
      'Detach magnetic ear pads quarterly to wipe the planar grille with a dry microfiber cloth.',
    ],
  },
];
