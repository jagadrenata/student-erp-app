const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export const NoteColors= [
  '#FFD6A5', // Peach
  '#CAFFBF', // Mint
  '#A0C4FF', // Blue
  '#FFB6C1', // Pink
  '#FFF5BA', // Yellow
  '#E0BBE4', // Purple
];

export default {
  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
  },
};
