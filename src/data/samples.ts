import { SamplePreset } from '../types';

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'molex-connector',
    name: 'Molex 43025-0600 Connector (Conflict Demo)',
    description: 'Connector with deliberate current rating conflict (2.5A vs 3.0A) and cross-source field merging.',
    tag: 'Connectors',
    source1: 'Product: Molex 43025-0600 Connector. Pitch: 3.0mm. Current Rating: 2.5A. Temperature Range: -40C to 105C.',
    source2: 'Molex 43025-0600 Connector — Voltage Rating: 250V, Current Rating: 3.0A, IP Rating: IP65.',
  },
  {
    id: 'te-cable-assembly',
    name: 'TE Connectivity M12 Industrial Sensor Cable',
    description: 'Industrial 4-pole sensor cable with complementary distributor specs and inferred flammability rating.',
    tag: 'Cables & Assemblies',
    source1: 'TE Connectivity M12 Industrial Sensor Cable Assembly 4-Pin A-Code. Conductor: 22 AWG, Voltage: 250V. Operating Temp: -25C to +80C. RoHS Compliant. Material: PUR Jacket, Gold-plated contacts.',
    source2: 'Distributor Listing: TE M12 4-Pole Connector Cable 2m Length. IP Rating: IP67 waterproof. Current: 4A. Designed for industrial automation, robotics, and proximity sensors.',
  },
  {
    id: 'ck-rocker-switch',
    name: 'C&K DA Series Sealed Power Rocker Switch',
    description: 'High current power rocker switch with front panel sealing and divergent voltage/terminal notations.',
    tag: 'Switches',
    source1: 'C&K Sealed Power Rocker Switch DA102J12S215PQF. Rating: 16A 125VAC / 10A 250VAC. Electrical Life: 10,000 cycles. IP65 front panel water sealing. UL Recognized & CSA certified.',
    source2: 'C&K DA Series Heavy-Duty Rocker Switch. Current: 16A. Terminals: Quick connect 0.250 inch. Body Material: Polyamide 66 (UL94V-2). Operating Temp: -20°C to +85°C. For industrial power supplies and appliances.',
  },
  {
    id: 'phoenix-terminal-block',
    name: 'Phoenix Contact PCB Terminal Block',
    description: 'Single-source entry with missing attributes to demonstrate AI inference and catalog gap detection.',
    tag: 'Terminals',
    source1: 'Phoenix Contact MKDS 1,5/ 3-5,08 PCB Terminal Block. Nominal current: 17.5 A. Rated voltage: 400 V. Pitch: 5.08 mm. Number of positions: 3. Screw connection with tension sleeve.',
    source2: '',
  },
];
