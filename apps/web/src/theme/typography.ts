/** Typography tokens — Persian-first, RTL. */

export const fontFamily = {
  display: '"Lalezar", "Vazirmatn", serif',
  body: '"Vazirmatn", Tahoma, sans-serif',
  mono: 'ui-monospace, "Cascadia Code", monospace',
} as const;

export const typeScale = {
  display: { size: "3rem", weight: 400, family: fontFamily.display },
  pageTitle: { size: "1.75rem", weight: 700, family: fontFamily.display },
  section: { size: "1.25rem", weight: 700, family: fontFamily.body },
  characterName: { size: "1.125rem", weight: 700, family: fontFamily.display },
  body: { size: "1rem", weight: 400, family: fontFamily.body },
  label: { size: "0.8125rem", weight: 500, family: fontFamily.body },
  button: { size: "0.9375rem", weight: 700, family: fontFamily.body },
  timer: { size: "1.5rem", weight: 700, family: fontFamily.mono },
} as const;
