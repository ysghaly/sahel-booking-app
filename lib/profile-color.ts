const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isValidProfileColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value);
}

function expandHexColor(hex: string): string | null {
  if (!isValidProfileColor(hex)) {
    return null;
  }

  if (hex.length === 4) {
    const [, r, g, b] = hex;
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  return hex;
}

export function getContrastTextColor(profileColor: string): string {
  const expanded = expandHexColor(profileColor);
  if (!expanded) {
    return "#78350f";
  }

  const red = Number.parseInt(expanded.slice(1, 3), 16);
  const green = Number.parseInt(expanded.slice(3, 5), 16);
  const blue = Number.parseInt(expanded.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

  return luminance > 0.6 ? "#18181b" : "#ffffff";
}

export function getBookedDateAppearance(profileColor: string | null | undefined): {
  className: string;
  style?: { backgroundColor: string; color: string };
} {
  if (!profileColor || !isValidProfileColor(profileColor)) {
    return {
      className:
        "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    };
  }

  return {
    className: "",
    style: {
      backgroundColor: profileColor,
      color: getContrastTextColor(profileColor),
    },
  };
}
