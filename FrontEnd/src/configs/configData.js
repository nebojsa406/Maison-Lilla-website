const fonts = {
  font1: "'Instrument Serif', Georgia, serif",
  font2: "'Instrument Serif', Georgia, serif",
  font3: "'DM Sans', sans-serif",
};

// Basic: white, gray, black
export const basicTheme = {
  primary: "#F8F8F5",
  secondary: "#F0F1EC",
  surface: "#E7E9E3",
  accent: "#343B35",
  highlight: "#71806F",

  bg: "#F8F8F5",
  bg1: "#F0F1EC",
  bg2: "#FCFCFA",
  bg3: "#E7E9E3",
  bg4: "#D9DDD5",

  txt1: "#202520",
  txt2: "#414940",
  txt3: "#626A62",
  txt4: "#798079",
  txtInverse: "#FFFFFF",

  border1: "#E6E8E2",
  border2: "#D5DAD2",
  border3: "#BFC7BC",
  border4: "#9DA79B",

  extra1: "#EEF0EB",
  extra2: "#5C655C",
  extra3: "#343B35",
  extra4: "#454D45",
  extra5: "#747D73",

  sage1: "#EEF1EA",
  sage2: "#C8D1C2",
  sage3: "#74866E",
  sage4: "#4B5E47",

  gold: "#8A6A32",
  clay: "#A65E4B",
  taupe: "#726E73",

  success: "#3F7047",
  warning: "#815F1B",
  error: "#AA3B45",
  info: "#37658A",
  action: "#4F674E",
  actionText: "#FFFFFF",
  actionHover: "#3F5239",

  ...fonts,

  shadow1: "0 2px 12px rgba(31,40,31,.06)",
  shadow2: "0 8px 30px rgba(31,40,31,.10)",
  shadow3: "0 16px 50px rgba(31,40,31,.16)",

  gradient1: "linear-gradient(135deg,#343B35,#5C655C,#9DA79B)",
  gradient2: "linear-gradient(135deg,#FCFCFA,#F0F1EC,#E7E9E3)",
  gradient3: "linear-gradient(135deg,#343B35,#454D45,#71806F)",
};

// Black: true black, white, brass (like polished clippers and chair fittings)
export const blackTheme = {
  primary: "#11130F",
  secondary: "#191C17",
  surface: "#232720",
  accent: "#C5A46D",
  highlight: "#E2C58A",

  bg: "#11130F",
  bg1: "#191C17",
  bg2: "#151712",
  bg3: "#232720",
  bg4: "#2E332B",

  txt1: "#F5F3ED",
  txt2: "#DDDCD3",
  txt3: "#ADB0A4",
  txt4: "#858B7E",
  txtInverse: "#171912",

  border1: "#272B24",
  border2: "#34392F",
  border3: "#484F42",
  border4: "#626B5A",

  extra1: "#242219",
  extra2: "#8E7348",
  extra3: "#E2C58A",
  extra4: "#C5A46D",
  extra5: "#ADA184",

  sage1: "#1C251F",
  sage2: "#405645",
  sage3: "#86A184",
  sage4: "#B4CBAA",

  gold: "#E2C58A",
  clay: "#CC8D76",
  taupe: "#AAA69A",

  success: "#86A184",
  warning: "#E1B96B",
  error: "#DE8186",
  info: "#8FAFC8",
  action: "#C5A46D",
  actionText: "#171912",
  actionHover: "#E2C58A",

  ...fonts,

  shadow1: "0 2px 12px rgba(0,0,0,.35)",
  shadow2: "0 8px 30px rgba(0,0,0,.48)",
  shadow3: "0 16px 50px rgba(0,0,0,.62)",

  gradient1: "linear-gradient(135deg,#232720,#8E7348,#E2C58A)",
  gradient2: "linear-gradient(135deg,#11130F,#191C17,#232720)",
  gradient3: "linear-gradient(135deg,#8E7348,#C5A46D,#E2C58A)",
};

// Cozy brown: oat, leather, coffee
export const brownTheme = {
  primary: "#F4EBDF",
  secondary: "#EBDDCC",
  surface: "#E3D1BC",
  accent: "#70452F",
  highlight: "#A87348",

  bg: "#F4EBDF",
  bg1: "#EBDDCC",
  bg2: "#FAF5EE",
  bg3: "#E3D1BC",
  bg4: "#D4BDA2",

  txt1: "#2C2118",
  txt2: "#4A3729",
  txt3: "#6C5543",
  txt4: "#846F5D",
  txtInverse: "#FBF6EF",

  border1: "#E8DAC8",
  border2: "#D8C2A8",
  border3: "#C1A485",
  border4: "#9D7C5E",

  extra1: "#F0E2D0",
  extra2: "#A9794F",
  extra3: "#70452F",
  extra4: "#885A3B",
  extra5: "#9A7B61",

  sage1: "#E6E7D8",
  sage2: "#BAC0A3",
  sage3: "#707B55",
  sage4: "#4E5B3C",

  gold: "#8C622C",
  clay: "#A35540",
  taupe: "#76685D",

  success: "#4E7046",
  warning: "#835B22",
  error: "#A4433C",
  info: "#41657D",
  action: "#70452F",
  actionText: "#FBF6EF",
  actionHover: "#5A3420",

  ...fonts,

  shadow1: "0 2px 12px rgba(62,41,24,.08)",
  shadow2: "0 8px 30px rgba(62,41,24,.14)",
  shadow3: "0 16px 50px rgba(62,41,24,.22)",

  gradient1: "linear-gradient(135deg,#70452F,#A9794F,#D4B38A)",
  gradient2: "linear-gradient(135deg,#FAF5EE,#EBDDCC,#E3D1BC)",
  gradient3: "linear-gradient(135deg,#70452F,#885A3B,#A87348)",
};

export const extremeTheme = {
  // Main palette — 5 cohesive colors
  primary: "#171525",
  secondary: "#242137",
  surface: "#332E49",
  accent: "#75658F",
  highlight: "#B7A5D6",

  // Backgrounds
  bg: "#171525",
  bg1: "#242137",
  bg2: "#1E1B2D",
  bg3: "#332E49",
  bg4: "#403955",

  // Text
  txt1: "#F8F7FC",
  txt2: "#D8D4E5",
  txt3: "#AAA3BD",
  txt4: "#817991",
  txtInverse: "#171525",

  // Borders
  border1: "#302B42",
  border2: "#403955",
  border3: "#514765",
  border4: "#665B7C",

  // Additional colors
  extra1: "#302743",
  extra2: "#75658F",
  extra3: "#B7A5D6",
  extra4: "#A18BBF",
  extra5: "#8C82A8",

  // Sage
  sage1: "#26352F",
  sage2: "#536C5A",
  sage3: "#91AD83",
  sage4: "#B9D5A5",

  // Semantic colors
  gold: "#E5BF79",
  clay: "#CF8D80",
  taupe: "#AAA0B4",

  success: "#91AD83",
  warning: "#E5BF79",
  error: "#D77E89",
  info: "#91A9C9",
  action: "#75658F",
  actionText: "#F8F7FC",
  actionHover: "#5E5177",

  // Typography
  font1: "'Instrument Serif', Georgia, serif",
  font2: "'Instrument Serif', Georgia, serif",
  font3: "'DM Sans', sans-serif",

  // Shadows
  shadow1: "0 2px 12px rgba(0,0,0,.12)",
  shadow2: "0 8px 30px rgba(0,0,0,.22)",
  shadow3: "0 16px 50px rgba(0,0,0,.35)",

  // Gradients
  gradient1: "linear-gradient(135deg,#242137,#75658F,#B7A5D6)",
  gradient2: "linear-gradient(135deg,#171525,#242137,#332E49)",
  gradient3: "linear-gradient(135deg,#75658F,#A18BBF,#B7A5D6)",
};
// Three barbershop themes with the same keys as extremeTheme.
// In the light themes the sage and extra scales are flipped
// (1 = soft tint, higher = stronger), so roles stay the same.