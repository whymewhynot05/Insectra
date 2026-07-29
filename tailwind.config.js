/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* --- design.md §2.1 核心色板 --- */
        void: "var(--bg-void)",
        app: "var(--bg-app)",
        panel: "var(--bg-panel)",
        raised: "var(--bg-raised)",
        inset: "var(--bg-inset)",
        line: {
          DEFAULT: "var(--line)",
          strong: "var(--line-strong)",
        },
        cream: {
          DEFAULT: "var(--cream)",
          dim: "var(--cream-dim)",
          mute: "var(--cream-mute)",
        },
        amber: {
          DEFAULT: "var(--amber)",
          hi: "var(--amber-hi)",
          deep: "var(--amber-deep)",
        },
        signal: {
          good: "var(--signal-good)",
          edge: "var(--signal-edge)",
          chaos: "var(--signal-chaos)",
        },
        /* --- §2.2 物种身份色 --- */
        sp: {
          drum: "var(--sp-drum)",
          bass: "var(--sp-bass)",
          chord: "var(--sp-chord)",
          lead: "var(--sp-lead)",
        },
        /* --- shadcn 兼容 --- */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        sans: ['"Space Grotesk"', '"Noto Sans SC"', "sans-serif"],
        mono: ['"IBM Plex Mono"', '"Noto Sans SC"', "monospace"],
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        /* §5.1 硬阴影 */
        key: "var(--shadow-key)",
        "key-pressed": "var(--shadow-key-pressed)",
        amber: "var(--shadow-amber)",
        "amber-pressed": "var(--shadow-amber-pressed)",
        pop: "var(--shadow-pop)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "led-pulse": {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "rec-blink": {
          "0%,49%": { opacity: "1" },
          "50%,100%": { opacity: "0.15" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "led-pulse": "led-pulse 1.2s ease-in-out infinite",
        "rec-blink": "rec-blink 1s step-end infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
