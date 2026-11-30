// The editable data. docs' flavour editor writes flavours.json; README explains the fields.
import palette from './palette.json' with { type: 'json' };
import flavours from './flavours.json' with { type: 'json' };

export const { hues, neutrals } = palette;
export { flavours };
