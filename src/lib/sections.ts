export type SectionMeta = {
  label: string;
  kicker: string;
  blurb: string;
};

export const SECTIONS: Record<string, SectionMeta> = {
  start: {
    label: 'Start',
    kicker: '01',
    blurb: 'What the world is, how to run it, and how this manual is written.',
  },
  world: {
    label: 'The world',
    kicker: '02',
    blurb: 'Trust, environment, and the models the city is built from.',
  },
  plugins: {
    label: 'Plugins',
    kicker: '03',
    blurb: 'CeeLo, AUX, Beer Pong, and how a reviewed release gets in.',
  },
  operate: {
    label: 'Operate',
    kicker: '04',
    blurb: 'Deploy the app and keep the wallet vault recoverable.',
  },
};
