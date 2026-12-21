<script setup lang="ts">
  defineProps<{ silenced: boolean }>();
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 600 470"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="case-side"
        x2=".4"
        y2="1"
      >
        <stop stop-color="#f95a13" />
        <stop
          offset=".21"
          stop-color="#c23309"
        />
        <stop
          offset=".93"
          stop-color="#922003"
        />
        <stop
          offset="1"
          stop-color="#631908"
        />
      </linearGradient>

      <linearGradient
        id="case-top"
        x2=".3"
        y2="1"
      >
        <stop stop-color="#ff9e4b" />
        <stop
          offset=".65"
          stop-color="#ff7129"
        />
        <stop
          offset="1"
          stop-color="#ffba68"
        />
      </linearGradient>

      <linearGradient
        id="case-front"
        x2="1"
        y2=".9"
      >
        <stop stop-color="#ff883d" />
        <stop
          offset=".3"
          stop-color="#ff6016"
        />
        <stop
          offset="1"
          stop-color="#eb4009"
        />
      </linearGradient>

      <linearGradient
        id="case-rim"
        x2=".2"
        y2="1"
      >
        <stop stop-color="#302e2b" />
        <stop
          offset=".4"
          stop-color="#26272b"
        />
        <stop
          offset="1"
          stop-color="#14151b"
        />
      </linearGradient>

      <linearGradient
        id="case-glass"
        x2=".9"
        y2="1"
      >
        <stop stop-color="#374245" />
        <stop
          offset=".39"
          stop-color="#232a2e"
        />
        <stop
          offset="1"
          stop-color="#171d23"
        />
      </linearGradient>

      <linearGradient
        id="case-key"
        x2=".2"
        y2=".76"
      >
        <stop stop-color="#49505a" />
        <stop
          offset=".3"
          stop-color="#2f3137"
        />
        <stop
          offset="1"
          stop-color="#13161c"
        />
      </linearGradient>

      <pattern
        id="case-lines"
        width="2"
        height="4"
        patternUnits="userSpaceOnUse"
      >
        <path
          stroke="#060e10"
          stroke-opacity=".24"
          stroke-width="1"
          d="M0 2h2"
        />
      </pattern>

      <pattern
        id="case-holes"
        width="8"
        height="9"
        patternUnits="userSpaceOnUse"
      >
        <circle
          cx="4"
          cy="4.5"
          r="2.1"
          fill="#fa722b"
        />
        <circle
          cx="4"
          cy="3.6"
          r="2.1"
          fill="#451905"
        />
      </pattern>

      <pattern
        id="case-slats"
        width="11"
        height="30"
        patternUnits="userSpaceOnUse"
      >
        <rect
          x="1"
          y="0"
          width="6"
          height="28"
          rx="3"
          fill="#e7642c"
        />
        <rect
          x="1.5"
          width="5"
          height="26.5"
          rx="2.5"
          fill="#4f1706"
        />
      </pattern>

      <g id="case-rubber">
        <path
          d="M0 0v18c1 12 52 11 54 0V0Z"
          fill="#16181d"
        />
        <path
          d="M1 12q19 7 52 0"
          fill="none"
          stroke="#404047"
          stroke-width="2"
        />
      </g>

      <g id="case-bolt">
        <circle
          cy="1"
          r="6.2"
          fill="#ffa25a"
        />
        <circle
          r="5.8"
          fill="#67230f"
        />
        <circle
          r="4.5"
          fill="#45403e"
        />
        <path
          stroke="#141415"
          stroke-width="1.6"
          d="M-3 0h6M0-3v6"
        />
      </g>

      <g id="case-tab">
        <path
          d="M0 5l3 15 47 8 22-13V0Z"
          fill="url(#case-key)"
        />
        <path
          d="M1 4l20-12 50 7-21 14Z"
          fill="#48484d"
          stroke="#55555a"
          stroke-width="1.5"
        />
      </g>

      <path
        id="num-0"
        fill-rule="evenodd"
        d="M8 0h42l8 8v90l-8 8H8l-8-8V8zm6 14v78h30V14zM1 0l19 19 1-1L3 0zm55 0L37 18l1 1L58 0zM1 106l18-18 1 1-17 17zm55 0L37 88l1-1 20 19zM0 52h16v2H0zm42 0h16v2H42z"
      />
      <path
        id="num-7"
        d="M2 4l5-4h42l3 3-12 11H13zm53 1 3 3v39l-6 5-8-7V16zm-3 49 6 5v38l-8 8-6-5V61z"
      />
      <path
        id="num-1"
        d="M55 5l3 3v39l-6 5-8-7V16zm-3 49 6 5v38l-8 8-6-5V61z"
      />

      <g id="num-8">
        <use href="#num-0" />
        <path d="M9 53l8-7h24l8 7-8 7H17z" />
      </g>
    </defs>

    <use
      href="#case-rubber"
      x="80"
      y="335"
    />
    <use
      href="#case-rubber"
      x="383"
      y="385"
    />
    <use
      href="#case-rubber"
      x="493"
      y="348"
    />

    <path
      fill="url(#case-side)"
      d="M32 127q0-19 17-28l91-54q10-6 31-2l367 62q31 6 31 35v182q0 18-16 29l-95 56q-9 5-32 1L72 347q-40-8-40-38Z"
    />
    <path
      fill="url(#case-top)"
      d="M35 115q3-10 14-16l91-54q10-6 31-2l367 62q21 4 26 15l-105 65-396-66z"
    />
    <path
      fill="#ffa95e"
      d="M58 97l93-53 13-2 62 10-77-6z"
    />

    <path
      d="M524 369V161q0-20-23-26L111 64"
      stroke="#792908"
      stroke-width="2"
      fill="none"
      opacity=".67"
    />
    <path
      d="M526 368V161q0-20-23-26L116 63"
      stroke="#ffb877"
      stroke-width="1"
      opacity=".57"
      fill="none"
    />

    <g transform="matrix(1 -.6 0 1 480 187)">
      <rect
        x="4"
        y="13"
        width="36"
        height="94"
        fill="url(#case-slats)"
      />
      <rect
        x="52"
        y="13"
        width="29"
        height="94"
        fill="url(#case-slats)"
      />

      <rect
        x="12"
        y="143"
        width="61"
        height="32"
        rx="4"
        fill="#e3622d"
      />
      <rect
        x="12"
        y="142"
        width="61"
        height="31"
        rx="4"
        fill="#771c09"
      />

      <rect
        x="16"
        y="146"
        width="53"
        height="23"
        rx="3"
        fill="#b1360f"
      />
      <rect
        x="46"
        y="150"
        width="19"
        height="14"
        rx="3"
        fill="#291614"
      />

      <circle
        cx="29"
        cy="157"
        r="7.5"
        fill="#401804"
      />
      <circle
        cx="29"
        cy="157"
        r="4.5"
        fill="#130e0d"
      />
    </g>

    <path
      d="M112 89l36-26 145 23-38 31z"
      fill="#d45018"
    />
    <use
      href="#case-tab"
      x="117"
      y="65"
    />
    <use
      href="#case-tab"
      x="183"
      y="76"
    />

    <path
      fill="#b23510"
      d="M259 114l49-31 184 30-48 33z"
    />
    <path
      fill="url(#case-key)"
      d="M266 96l179 12 38-15v20l-41 26-176-29z"
    />

    <path
      d="M266 96l39-25 178 22-42 26z"
      fill="#41454b"
      stroke="#565b61"
      stroke-width="1.4"
    />
    <path
      d="M306 73l171 21m-175-18 169 21m-174-18 169 21m-174-18 169 21m-174-18 169 21m-174-18 169 21m-174-18 169 21m-174-18 169 21"
      stroke="#23282c"
      stroke-width="1.3"
    />

    <g transform="matrix(1 .17 0 1 30 92)">
      <rect
        x="1"
        y="1"
        width="440"
        height="244"
        rx="29"
        fill="#aa300a"
      />
      <rect
        x="1"
        y="1"
        width="438"
        height="241"
        rx="29"
        fill="url(#case-front)"
        stroke="#ff8243"
        stroke-width="1.4"
      />
      <path
        d="M2 54V32Q2 1 32 1h366q36 0 40 24"
        fill="none"
        stroke="#ffba77"
        stroke-width="2.8"
      />

      <rect
        x="22"
        y="23"
        width="396"
        height="173"
        rx="17"
        fill="#ff9047"
      />
      <rect
        x="22"
        y="21"
        width="396"
        height="173"
        rx="17"
        fill="#a03518"
      />
      <rect
        x="25"
        y="25"
        width="390"
        height="166"
        rx="15"
        fill="url(#case-rim)"
      />

      <rect
        x="36"
        y="36"
        width="368"
        height="144"
        rx="8"
        fill="url(#case-glass)"
        stroke="#0c1115"
        stroke-width="2"
      />
      <path
        d="M42 37h241L157 178H71L194 37H42zm260 0h16L193 178h-17Z"
        fill="#cee5cb"
        opacity=".052"
      />

      <g
        transform="translate(73 55) skewX(-5)"
        fill="#dfff85"
      >
        <g opacity=".055">
          <use href="#num-8" />
          <use
            href="#num-8"
            x="74"
          />
          <use
            href="#num-8"
            x="183"
          />
          <use
            href="#num-8"
            x="257"
          />
        </g>

        <g :opacity="silenced ? 0 : 1">
          <use href="#num-0" />
          <use
            href="#num-7"
            x="74"
          />
          <use
            href="#num-1"
            x="183"
          />
          <use
            href="#num-1"
            x="257"
          />

          <rect
            x="151"
            y="29"
            width="13"
            height="13"
          />
          <rect
            x="151"
            y="64"
            width="13"
            height="13"
          />
        </g>

        <g
          class="done-readout"
          :opacity="silenced ? 1 : 0"
        >
          <use
            href="#num-0"
            x="52"
          />
          <path d="M132 7l7-7h50v14h-43v32h36v14h-36v46h-14zm80 0 7-7h50v14h-43v32h36v14h-36v46h-14z" />
        </g>
      </g>

      <rect
        x="36"
        y="36"
        width="368"
        height="144"
        rx="8"
        fill="url(#case-lines)"
      />

      <use
        href="#case-bolt"
        x="17"
        y="16"
      />
      <use
        href="#case-bolt"
        x="423"
        y="16"
      />
      <use
        href="#case-bolt"
        x="17"
        y="225"
      />
      <use
        href="#case-bolt"
        x="423"
        y="225"
      />

      <text
        x="42"
        y="221"
        font-family="Helvetica,Arial,sans-serif"
        font-size="17"
        font-weight="900"
        letter-spacing="-.6"
        fill="#291515"
      >
        PiClock
      </text>

      <path
        d="M120 209v12"
        stroke="#531905"
      />

      <text
        x="135"
        y="220"
        font-size="10"
        letter-spacing="1.3"
        font-family="monospace"
        fill="#381806"
      >
        JA–01
      </text>

      <rect
        x="254"
        y="204"
        width="145"
        height="19"
        fill="url(#case-holes)"
      />
    </g>
  </svg>
</template>
