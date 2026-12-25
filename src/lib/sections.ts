export type SectionMeta = {
  label: string;
  kicker: string;
  blurb: string;
};

export const SECTIONS: Record<string, SectionMeta> = {
  start: {
    label: 'Start',
    kicker: '01',
    blurb: 'What Multyverz is, how to get started, and what is coming next.',
  },
  world: {
    label: 'The world',
    kicker: '02',
    blurb: 'Navigation, community safety, supported devices, and 3D assets.',
  },
  plugins: {
    label: 'Plugins',
    kicker: '03',
    blurb: 'Games, music, venues, and creator opportunities.',
  },
  operate: {
    label: 'Help',
    kicker: '04',
    blurb: 'Availability, troubleshooting, and wallet information.',
  },
  packages: {
    label: 'Packages & SDKs',
    kicker: '05',
    blurb: 'Official @multyverz/* npm packages, CLI tools, multiplayer SDKs, fairness verifiers, and Bit.dev components.',
  },
};
