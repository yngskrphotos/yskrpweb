import type {Config} from "tailwindcss";
export default {content:["./app/**/*.tsx","./components/**/*.tsx"],theme:{extend:{colors:{paper:"var(--paper)",ink:"var(--ink)",card:"var(--card)",mute:"var(--mute)",red:"var(--red)"},fontFamily:{head:["var(--font-head)","Impact","sans-serif"],body:["var(--font-body)","system-ui","sans-serif"]}}},plugins:[]} satisfies Config;
