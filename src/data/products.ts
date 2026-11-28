import { Product, ProductId } from '../types/product';

export const BRAND_MEDIA = {
  heroFlagship: '/src/assets/images/hero_kova_flagship_1795827205847.jpg',
  atelierLab: '/src/assets/images/story_atelier_lab_1795827207588.jpg',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'kova-one',
    slug: 'kova-one',
    name: 'Kova One',
    category: 'smartphone',
    categoryLabel: 'Flagship Smartphone',
    tagline: 'Machined Grade-5 titanium and micro-blasted zirconia ceramic.',
    shortDescription:
      'A 6.7-inch reference mobile instrument powered by the 3nm Kova S1 Neural chip and triple-array periscope optics.',
    longDescription:
      'Designed from a single billet of aerospace Grade-5 titanium, Kova One balances architectural permanence with optical clarity. Its matte zirconia ceramic rear panel resists micro-abrasion while housing an optically stabilized 5x periscope telephoto system calibrated for natural color fidelity.',
    basePrice: 1199,
    availability: 'Ships in 2 business days',
    heroImage: '/src/assets/images/product_kova_one_1795827206404.jpg',
    galleryCaption: 'Kova One in Obsidian Slate with sapphire triple-array optics on travertine.',
    finishes: [
      {
        id: 'raw-titanium',
        name: 'Raw Titanium',
        hex: '#9B9993',
        secondaryHex: '#43464B',
        metalness: 0.9,
        roughness: 0.24,
        clearcoat: 0.2,
        description: 'Fine directional brushed Grade-5 titanium rail with basalt-gray ceramic back.',
      },
      {
        id: 'obsidian-slate',
        name: 'Obsidian Slate',
        hex: '#22252A',
        secondaryHex: '#15171B',
        metalness: 0.86,
        roughness: 0.28,
        clearcoat: 0.25,
        description: 'Physical vapor deposited charcoal titanium paired with deep matte obsidian ceramic.',
      },
      {
        id: 'basalt-clay',
        name: 'Basalt Clay',
        hex: '#B35D41',
        secondaryHex: '#2E2B2A',
        metalness: 0.78,
        roughness: 0.32,
        clearcoat: 0.2,
        description: 'Warm anodized copper-oxide titanium frame with dark umber ceramic backing.',
      },
      {
        id: 'glacier-silver',
        name: 'Glacier Silver',
        hex: '#D8DBDF',
        secondaryHex: '#B6BBC2',
        metalness: 0.92,
        roughness: 0.2,
        clearcoat: 0.3,
        description: 'Bead-blasted bright titanium rails with cool mineral porcelain finish.',
      },
    ],
    configurationLabel: 'Storage Capacity',
    configurations: [
      { id: '256gb', label: '256 GB', priceDelta: 0, detail: 'UFS 4.1 NVMe Flash' },
      { id: '512gb', label: '512 GB', priceDelta: 150, detail: 'UFS 4.1 NVMe Flash' },
      { id: '1tb', label: '1 TB', priceDelta: 350, detail: 'ProRAW Video Ready' },
    ],
    specifications: {
      display: '6.7" LTPO Micro-OLED, 3120 × 1440 (512 ppi), 1–120Hz adaptive, 2,200 nits peak',
      dimensions: '159.4 × 74.8 × 7.9 mm',
      weight: '198 g',
      processor: 'Kova S1 Neural (3nm, 8-core CPU, 12-core GPU, 42 TOPS NPU)',
      memory: '16 GB LPDDR5X Unified',
      storage: '256 GB / 512 GB / 1 TB UFS 4.1',
      camera: '50MP 1-inch Main (f/1.6 OIS) + 48MP Ultrawide (122°) + 50MP 5x Periscope (120mm)',
      battery: '5,100 mAh Silicon-Anode · 45W USB-C PD + 25W Qi2 Magnetic',
      connectivity: '5G mmWave/Sub-6, Wi-Fi 7 (802.11be), Bluetooth 5.4, UWB Gen 2, USB 3.2 Gen 2',
      materials: 'Grade-5 Brushed Titanium Frame, Micro-Blasted Zirconia Ceramic, Sapphire Lens Cover',
    },
    highlights: [
      { label: 'Chassis Alloy', value: 'Ti-6Al-4V', unit: 'Grade 5' },
      { label: 'Optical Zoom', value: '5.0×', unit: '120mm Periscope' },
      { label: 'Frame Rate', value: '1–120', unit: 'Hz LTPO OLED' },
      { label: 'Cell Capacity', value: '5,100', unit: 'mAh Silicon-Anode' },
    ],
    hotspots: [
      {
        id: 'optics',
        title: 'Triple-Array Periscope Optics',
        subtitle: 'Sapphire Crystal Housing',
        description:
          'Three phase-matched lenses sealed behind anti-reflective sapphire glass, capturing 14-bit DNG raw stills with zero shutter lag.',
        metric: '50MP · f/1.6 – f/2.8',
        position: [0.0, 0.55, -0.14],
        cameraPreset: 'rear',
      },
      {
        id: 'display',
        title: 'Reference LTPO Micro-OLED',
        subtitle: 'Factory Calibrated Delta-E < 0.8',
        description:
          'Micro-lens array increases off-axis brightness while maintaining pure black uniformity and variable 1Hz always-on refresh.',
        metric: '2,200 nits · 512 ppi',
        position: [0.0, 0.12, 0.11],
        cameraPreset: 'front',
      },
      {
        id: 'frame',
        title: 'CNC-Machined Titanium Rail',
        subtitle: 'Precision Chamfered Architecture',
        description:
          'Milled with 0.02mm tolerances and micro-chamfered edges that diffuse specular glare and improve long-session ergonomics.',
        metric: '7.9 mm profile · 198 g',
        position: [0.53, 0.0, 0.0],
        cameraPreset: 'side',
      },
      {
        id: 'silicon',
        title: 'Kova S1 Neural Architecture',
        subtitle: '3nm Custom SoC + Vapor Chamber',
        description:
          'Sustains peak inference and 4K120 log capture without thermal throttling via a copper-graphene vapor spreader.',
        metric: '42 TOPS On-Device',
        position: [-0.15, -0.25, -0.09],
        cameraPreset: 'detail',
      },
    ],
    storyChapters: [
      {
        index: '01',
        title: 'Optical Geometry Without Compromise',
        summary:
          'Instead of algorithmic oversharpening, Kova One pairs a large 1-inch primary sensor with precision glass elements and subtle tone mapping that preserves filmic highlight roll-off.',
        metricLabel: 'Dynamic Range',
        metricValue: '14.2 Stops',
      },
      {
        index: '02',
        title: 'Thermal Stability Under Load',
        summary:
          'The zirconia ceramic backplate conducts heat evenly into a multi-layer graphite vapor chamber, keeping frame rates flat across prolonged computational workloads.',
        metricLabel: 'Sustained Efficiency',
        metricValue: '+34% vs Gen 0',
      },
      {
        index: '03',
        title: 'Designed for Five-Year Serviceability',
        summary:
          'Dual-entry fastener architecture lets certified technicians replace the display or silicon-anode battery in under 15 minutes without destructive adhesives.',
        metricLabel: 'Battery Retention',
        metricValue: '1,200 Cycles @ 85%',
      },
    ],
    relatedIds: ['kova-chrono', 'kova-acoustic-h1', 'kova-studio-15'],
  },
  {
    id: 'kova-studio-15',
    slug: 'kova-studio-15',
    name: 'Kova Studio 15',
    category: 'laptop',
    categoryLabel: 'Precision Workstation',
    tagline: 'CNC-milled aluminum architecture with a 15.3-inch Tandem OLED canvas.',
    shortDescription:
      'Silent workstation computing powered by the Kova M1 Pro chip, 36 GB unified memory, and a calibrated 3.2K reference display.',
    longDescription:
      'Engineered for industrial designers, filmmakers, and software architects, Kova Studio 15 delivers desktop-class sustained throughput inside a 13.8 mm milled unibody. Dual-layer Tandem OLED technology reaches 1,600 nits HDR peak luminance with zero blooming.',
    basePrice: 2299,
    availability: 'Ships in 3 business days',
    heroImage: null,
    galleryCaption: 'Kova Studio 15 architectural wireframe and unibody tolerance study.',
    finishes: [
      {
        id: 'anodized-graphite',
        name: 'Anodized Graphite',
        hex: '#2C3037',
        secondaryHex: '#181A1E',
        metalness: 0.88,
        roughness: 0.28,
        clearcoat: 0.15,
        description: 'Deep bead-blasted matte graphite aluminum with black anodized keywells.',
      },
      {
        id: 'raw-aluminum',
        name: 'Raw Aluminum',
        hex: '#C9CDD3',
        secondaryHex: '#8E949D',
        metalness: 0.92,
        roughness: 0.22,
        clearcoat: 0.18,
        description: '100% recycled 6000-series natural silver aluminum with micro-etched surface.',
      },
      {
        id: 'warm-pewter',
        name: 'Warm Pewter',
        hex: '#847F77',
        secondaryHex: '#4E4B46',
        metalness: 0.85,
        roughness: 0.3,
        clearcoat: 0.15,
        description: 'Architectural warm mineral titanium-tinted aluminum finish.',
      },
    ],
    configurationLabel: 'Memory & Storage',
    configurations: [
      { id: '36gb-1tb', label: '36 GB / 1 TB SSD', priceDelta: 0, detail: 'Kova M1 Pro (14-Core CPU)' },
      { id: '64gb-2tb', label: '64 GB / 2 TB SSD', priceDelta: 500, detail: 'Kova M1 Max (16-Core CPU)' },
      { id: '96gb-4tb', label: '96 GB / 4 TB SSD', priceDelta: 1100, detail: 'Kova M1 Max Studio Tier' },
    ],
    specifications: {
      display: '15.3" Tandem OLED, 3200 × 2000 (246 ppi), 120Hz ProMotion, 1,600 nits HDR, 100% DCI-P3',
      dimensions: '340.2 × 236.5 × 13.8 mm',
      weight: '1.48 kg',
      processor: 'Kova M1 Pro (14-Core CPU, 20-Core GPU, 280 GB/s Bandwidth)',
      memory: '36 GB / 64 GB / 96 GB Unified LPDDR5X',
      storage: '1 TB / 2 TB / 4 TB PCIe Gen 5 NVMe',
      camera: '1080p Studio Glass Lens with Dual-Array Beamforming Mics & Mechanical Privacy Shutter',
      battery: '84 Wh Lithium-Polymer · Up to 19 hours video playback · 140W GaN USB-C',
      connectivity: '3× Thunderbolt 5 (120 Gbps), HDMI 2.1, SDXC UHS-II, 3.5mm High-Impedance Jack, Wi-Fi 7',
      materials: '100% Recycled CNC-Milled 6000-Series Aluminum Unibody, Etched Matte Glass Trackpad',
    },
    highlights: [
      { label: 'Display Tech', value: '3.2K', unit: 'Tandem OLED' },
      { label: 'Thin Profile', value: '13.8', unit: 'mm Unibody' },
      { label: 'Bandwidth', value: '280', unit: 'GB/s Unified' },
      { label: 'Battery Life', value: '19', unit: 'Hours Active' },
    ],
    hotspots: [
      {
        id: 'tandem-oled',
        title: 'Tandem OLED Reference Panel',
        subtitle: 'Dual-Emitter Stack Architecture',
        description:
          'Stacks two organic light-emitting layers in series to double panel lifespan while achieving 1,600 nits peak specular highlights.',
        metric: '3200 × 2000 · 120Hz',
        position: [0.0, 0.42, -0.58],
        cameraPreset: 'front',
      },
      {
        id: 'keyboard',
        title: '1.3mm Precision Scissor Deck',
        subtitle: 'Machined Aluminum Keywells',
        description:
          'Custom-tuned stainless steel scissor stabilizers deliver crisp tactile actuation alongside a pressure-sensing haptic glass trackpad.',
        metric: '1.3 mm Travel · Haptic Force',
        position: [0.0, 0.05, 0.15],
        cameraPreset: 'angle',
      },
      {
        id: 'ports',
        title: 'Triple Thunderbolt 5 I/O',
        subtitle: '120 Gbps Bidirectional',
        description:
          'Drive up to three 6K reference displays simultaneously or transfer 100 GB of cinema RAW footage in under 15 seconds.',
        metric: '3× TB5 + SDXC UHS-II',
        position: [-0.92, 0.02, 0.12],
        cameraPreset: 'side',
      },
      {
        id: 'hinge',
        title: 'Zero-Torque Monoblock Hinge',
        subtitle: 'Single-Hand Opening Calibration',
        description:
          'Precision-lapped steel clutch mechanism opens smoothly with one finger while eliminating display wobble during desk typing.',
        metric: '50,000+ Cycle Rated',
        position: [0.0, 0.06, -0.56],
        cameraPreset: 'rear',
      },
    ],
    storyChapters: [
      {
        index: '01',
        title: 'Reference Color Without an External Monitor',
        summary:
          'Every Kova Studio 15 panel is individually spectroradiometer-calibrated on the assembly line for D65 white point accuracy and true 10-bit gradient smoothness.',
        metricLabel: 'Factory Accuracy',
        metricValue: 'Delta-E < 0.6',
      },
      {
        index: '02',
        title: 'Acoustic Silence by Design',
        summary:
          'Low-impedance vapor channels pair with asymmetric twin-impeller fans that remain completely silent during compilation, grading, and audio mixing.',
        metricLabel: 'Acoustic Floor',
        metricValue: '0 dBA Idle / 22 dBA Load',
      },
      {
        index: '03',
        title: 'Modular Storage & Battery Service',
        summary:
          'Secured with standard Torx T5 fasteners beneath the baseplate, enabling straightforward battery replacement and thermal maintenance.',
        metricLabel: 'Recycled Alloy',
        metricValue: '100% Enclosure',
      },
    ],
    relatedIds: ['kova-one', 'kova-acoustic-h1', 'kova-chrono'],
  },
  {
    id: 'kova-chrono',
    slug: 'kova-chrono',
    name: 'Kova Chrono',
    category: 'wearable',
    categoryLabel: 'Biometric Instrument',
    tagline: 'Horological titanium craftsmanship paired with clinical-grade biometric sensing.',
    shortDescription:
      'A 44mm Grade-5 titanium wearable with domed sapphire glass, dual-frequency GNSS, and 72-hour continuous operation.',
    longDescription:
      'Kova Chrono treats wearable computing with the restraint of Swiss mechanical horology. Beneath its domed sapphire crystal lies an ultra-bright 2,400-nit LTPO dial and a multi-wavelength optical sensor array engineered for continuous recovery and endurance metrics.',
    basePrice: 499,
    availability: 'In stock · Ready to ship',
    heroImage: '/src/assets/images/product_kova_chrono_1795827207286.jpg',
    galleryCaption: 'Kova Chrono 44mm in Brushed Titanium with knurled crown and woven nylon strap.',
    finishes: [
      {
        id: 'brushed-titanium',
        name: 'Brushed Titanium',
        hex: '#A5A39D',
        secondaryHex: '#484B50',
        metalness: 0.94,
        roughness: 0.22,
        clearcoat: 0.3,
        description: 'Satin-brushed Grade-5 titanium case with slate woven technical strap.',
      },
      {
        id: 'dlc-carbon',
        name: 'DLC Carbon',
        hex: '#1F2124',
        secondaryHex: '#121316',
        metalness: 0.88,
        roughness: 0.25,
        clearcoat: 0.35,
        description: 'Diamond-like carbon coated dark titanium case with obsidian fluoroelastomer band.',
      },
      {
        id: 'sandstone',
        name: 'Sandstone',
        hex: '#C4B6A2',
        secondaryHex: '#7A7165',
        metalness: 0.84,
        roughness: 0.28,
        clearcoat: 0.25,
        description: 'Warm sand-blasted champagne titanium finish with taupe alpine weave strap.',
      },
    ],
    configurationLabel: 'Case & Connectivity',
    configurations: [
      { id: '44mm-gps', label: '44 mm · GPS + Dual GNSS', priceDelta: 0, detail: 'Woven Nylon Strap' },
      { id: '44mm-lte', label: '44 mm · GPS + Cellular LTE', priceDelta: 100, detail: 'Fluoroelastomer + Woven' },
      { id: '44mm-link', label: '44 mm · Titanium Link Edition', priceDelta: 220, detail: 'Grade-5 Link Bracelet' },
    ],
    specifications: {
      display: '1.9" Circular LTPO AMOLED, 480 × 480 (356 ppi), 2,400 nits peak, Domed Sapphire Crystal',
      dimensions: '44.0 × 44.0 × 10.6 mm',
      weight: '42 g (case only)',
      processor: 'Kova W1 Dual-Architecture Co-Processor (Ultra-Low Power Cortex + NPU)',
      memory: '4 GB RAM',
      storage: '64 GB Onboard Audio & Offline Topographic Maps',
      camera: 'N/A (Haptic Shutter Remote for Kova One)',
      battery: '580 mAh · 72 hours typical use · 120 hours expedition GNSS mode',
      connectivity: 'Dual-Frequency L1+L5 GNSS, Bluetooth 5.4, Wi-Fi, NFC, UWB, Optional eSIM LTE',
      materials: 'Grade-5 Titanium Case, Domed Sapphire Crystal, Ceramic Sensor Array',
      sensors: 'Multi-wavelength PPG, Skin Temperature, Barometric Altimeter, ECG, 9-Axis IMU',
    },
    highlights: [
      { label: 'Crystal', value: 'Sapphire', unit: 'Domed Optical' },
      { label: 'Endurance', value: '72', unit: 'Hours Typical' },
      { label: 'Peak Dial', value: '2,400', unit: 'Nits LTPO' },
      { label: 'Water Rating', value: '100', unit: 'Meters (10 ATM)' },
    ],
    hotspots: [
      {
        id: 'sapphire',
        title: 'Domed Sapphire Crystal',
        subtitle: 'Mohs 9 Scratch Resistance',
        description:
          'CNC-ground single-crystal sapphire with dual-side anti-reflective coating ensures effortless readability under direct alpine sun.',
        metric: '2,400 nits · AR Coated',
        position: [0.0, 0.0, 0.25],
        cameraPreset: 'front',
      },
      {
        id: 'crown',
        title: 'Knurled Haptic Crown',
        subtitle: 'Optical Encoder + Detents',
        description:
          'Micro-machined titanium crown delivers crisp mechanical feedback ticks for scrolling menus even while wearing winter gloves.',
        metric: '0.1° Optical Resolution',
        position: [0.64, 0.0, 0.02],
        cameraPreset: 'side',
      },
      {
        id: 'biometric',
        title: '8-Channel Optical Sensor Pod',
        subtitle: 'Flush Zirconia Rear Array',
        description:
          'Simultaneously samples heart rate variability, blood oxygen trends, and wrist skin temperature with motion-artifact cancellation.',
        metric: 'Continuous 100Hz Sampling',
        position: [0.0, 0.0, -0.22],
        cameraPreset: 'rear',
      },
      {
        id: 'lugs',
        title: 'Quick-Release Lug Architecture',
        subtitle: 'Tool-Free Strap System',
        description:
          'Spring-loaded titanium pins lock bands securely with zero rattle while enabling 3-second strap swaps.',
        metric: '22 mm Standard Fit',
        position: [0.0, 0.65, 0.0],
        cameraPreset: 'angle',
      },
    ],
    storyChapters: [
      {
        index: '01',
        title: 'Three-Day Autonomy Without Dimming the Dial',
        summary:
          'A dedicated co-processor handles ambient watch-face rendering and step telemetry at microwatt draw, reserving main compute strictly for active workouts and mapping.',
        metricLabel: 'Active Runtime',
        metricValue: '72 Hours',
      },
      {
        index: '02',
        title: 'Dual-Frequency Urban & Alpine Tracking',
        summary:
          'Simultaneous L1 and L5 satellite reception eliminates multipath drift between city skyscrapers and dense forest canopies.',
        metricLabel: 'Position Precision',
        metricValue: '< 1.2 m CEP',
      },
      {
        index: '03',
        title: 'Quiet Biometric Guidance',
        summary:
          'Instead of noisy notification rings, Kova Chrono synthesizes overnight HRV, resting heart rate, and sleep latency into a single calm readiness briefing each morning.',
        metricLabel: 'Sensor Channels',
        metricValue: '8 Optical + Thermal',
      },
    ],
    relatedIds: ['kova-one', 'kova-acoustic-h1', 'kova-studio-15'],
  },
  {
    id: 'kova-acoustic-h1',
    slug: 'kova-acoustic-h1',
    name: 'Kova Acoustic H1',
    category: 'audio',
    categoryLabel: 'Reference Wireless Headphones',
    tagline: '45mm planar magnetic transducers in anodized aluminum and lambskin.',
    shortDescription:
      'Studio-accurate planar magnetic acoustics, adaptive -44 dB noise isolation, and lossless USB-C DAC playback for 42 hours.',
    longDescription:
      'Most wireless headphones rely on heavy DSP equalization to mask driver distortion. Kova Acoustic H1 starts with an ultra-low-mass 45mm planar magnetic diaphragm suspended in CNC-machined aluminum housings for effortless transient speed and natural spatial imaging.',
    basePrice: 599,
    availability: 'In stock · Ready to ship',
    heroImage: '/src/assets/images/product_kova_acoustic_1795827207130.jpg',
    galleryCaption: 'Kova Acoustic H1 planar reference headphones in Charcoal Anodized aluminum.',
    finishes: [
      {
        id: 'charcoal-anodized',
        name: 'Charcoal Anodized',
        hex: '#36393F',
        secondaryHex: '#181A1D',
        metalness: 0.85,
        roughness: 0.3,
        clearcoat: 0.15,
        description: 'Matte anodized dark aluminum cups with supple black lambskin ear pads.',
      },
      {
        id: 'brushed-silver',
        name: 'Brushed Silver',
        hex: '#D2D5DA',
        secondaryHex: '#46494E',
        metalness: 0.92,
        roughness: 0.22,
        clearcoat: 0.2,
        description: 'Natural machined silver aluminum yokes paired with charcoal acoustic grille.',
      },
      {
        id: 'espresso-bronze',
        name: 'Espresso Bronze',
        hex: '#7C5D49',
        secondaryHex: '#2C231E',
        metalness: 0.84,
        roughness: 0.28,
        clearcoat: 0.2,
        description: 'Warm anodized bronze aluminum housings with dark espresso leather cushions.',
      },
    ],
    configurationLabel: 'Edition & Accessories',
    configurations: [
      { id: 'standard', label: 'Standard Edition', priceDelta: 0, detail: 'Hardshell Case + USB-C Lossless Cable' },
      { id: 'studio-bundle', label: 'Studio Reference Bundle', priceDelta: 90, detail: 'Extra Perforated Pads + Balanced 4.4mm Cable' },
    ],
    specifications: {
      display: 'N/A (Tactile Rotary Volume Dial & Capacitive Touch Surface)',
      dimensions: '192 × 168 × 78 mm',
      weight: '318 g',
      processor: 'Dual Kova A1 DSP Acoustic Chips (48-bit internal pipeline)',
      memory: 'Embedded Low-Latency Acoustic Buffer',
      storage: 'N/A',
      camera: 'N/A',
      battery: '42 hours (ANC On) · 58 hours (ANC Off) · 10 min charge = 6 hours playback',
      connectivity: 'Bluetooth 5.4 (LDAC, LC3, aptX Lossless, AAC), USB-C 24-bit/192kHz DAC, 3.5mm Analog',
      materials: 'Anodized 6000-Series Aluminum Yokes, Spring-Steel Band, Memory Foam & Lambskin',
      audio: '45mm Planar Magnetic Drivers · 8 Hz – 48 kHz Frequency Response · -44 dB Hybrid ANC',
    },
    highlights: [
      { label: 'Transducer', value: '45', unit: 'mm Planar Magnetic' },
      { label: 'Noise Floor', value: '-44', unit: 'dB Hybrid ANC' },
      { label: 'USB-C DAC', value: '24/192', unit: 'Bit-Perfect kHz' },
      { label: 'Playback', value: '42', unit: 'Hours ANC Active' },
    ],
    hotspots: [
      {
        id: 'planar-driver',
        title: '45mm Planar Magnetic Driver',
        subtitle: '2-Micron Polyimide Diaphragm',
        description:
          'Evenly driven across its entire surface by dual-sided N52 neodymium arrays, reducing total harmonic distortion below 0.08%.',
        metric: '8 Hz – 48 kHz · < 0.08% THD',
        position: [0.52, -0.08, 0.0],
        cameraPreset: 'side',
      },
      {
        id: 'yoke',
        title: 'Articulated Machined Yokes',
        subtitle: 'Zero-Creak Monoblock Pivots',
        description:
          'CNC-milled aluminum suspension yokes distribute clamping force evenly across any cranial geometry without plastic friction noise.',
        metric: '318 g Balanced Mass',
        position: [-0.52, 0.16, 0.0],
        cameraPreset: 'angle',
      },
      {
        id: 'cushions',
        title: 'Acoustic Memory Lambskin Pads',
        subtitle: 'Magnetic Quick-Swap Architecture',
        description:
          'Angled acoustic memory foam wrapped in perforated lambskin creates a consistent low-frequency seal and snaps off cleanly for replacement.',
        metric: 'Magnetic Tool-Free Mount',
        position: [0.44, -0.1, 0.15],
        cameraPreset: 'front',
      },
      {
        id: 'dial',
        title: 'Precision Rotary Volume Ring',
        subtitle: 'Tactile Analog Feel',
        description:
          'Stepped metallic control dial adjusts gain smoothly in 1 dB increments while a single press switches between Transparency and ANC.',
        metric: '1 dB Stepped Control',
        position: [-0.54, -0.18, 0.12],
        cameraPreset: 'detail',
      },
    ],
    storyChapters: [
      {
        index: '01',
        title: 'Planar Accuracy Untethered',
        summary:
          'Conventional dynamic cones flex unevenly at high frequencies. Our 2-micron planar film accelerates uniformly across the acoustic wavefront for crystalline micro-detail.',
        metricLabel: 'Harmonic Distortion',
        metricValue: '< 0.08% @ 1kHz',
      },
      {
        index: '02',
        title: 'Silence Without Cabin Pressure',
        summary:
          'Eight phase-calibrated microphones sample external noise 48,000 times per second, attenuating low-frequency rumble without artificial ear-drum pressure.',
        metricLabel: 'Adaptive Attenuation',
        metricValue: 'Up to -44 dB',
      },
      {
        index: '03',
        title: 'Built to Outlast Battery Cycles',
        summary:
          'Magnetic ear cushions, replaceable headband leather, and serviceable battery cells mean your acoustic investment stays in daily rotation for years.',
        metricLabel: 'Wired Studio Mode',
        metricValue: '24-bit / 192 kHz',
      },
    ],
    relatedIds: ['kova-one', 'kova-studio-15', 'kova-chrono'],
  },
];

export function getProductById(id: string | undefined): Product | undefined {
  return PRODUCTS.find((p) => p.id === id || p.slug === id);
}

export function getRelatedProducts(ids: ProductId[]): Product[] {
  return ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
}
