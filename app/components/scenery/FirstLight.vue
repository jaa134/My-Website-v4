<template>
  <svg
    class="lookout-intro"
    viewBox="0 0 1000 600"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <defs>
      <!-- The sky extends above the portrait crop and across both wings of the panorama. -->
      <clipPath id="first-light-skyline">
        <path
          d="M-1420 -1200 H1580 V202 L1500 186 1420 215 1355 182 1284 222 1203 156 1172 185 1149 170 1114 182 1071 132 1047 154 1034 149 1000 172
          975 184 942 205 918 190 874 218 855 214 815 252 809 244 809 231 805 231 805 243 801 237 786 228 770 241
          754 202 740 191 733 171 726 170 720 151 706 133 697 137 692 149 676 155 669 172 654 178 598 256 579 257 566 243
          512 296 489 283 443 310 435 306 415 323 374 333 315 378 295 371 186 428 159 431 99 439 0 439
          -81 428 -162 438 -235 419 -322 413 -410 397 -478 407 -531 385 -612 411 -654 400 -710 402 -778 384 -811 392 -864 370
          -951 391 -976 383 -1090 402 -1202 378 -1236 366 -1298 378 -1420 346Z"
        />
      </clipPath>

      <linearGradient
        id="first-light-predawn"
        gradientUnits="userSpaceOnUse"
        x2="0"
        y1="-320"
        y2="820"
      >
        <stop stop-color="#020e23" />
        <stop
          offset=".28"
          stop-color="#0a1e3c"
        />
        <stop
          offset=".46"
          stop-color="#254879"
        />
        <stop
          offset=".60"
          stop-color="#a86787"
        />
        <stop
          offset=".68"
          stop-color="#ff9069"
        />
        <stop
          offset=".81"
          stop-color="#ffd185"
        />
        <stop
          offset="1"
          stop-color="#fff1c5"
        />
      </linearGradient>

      <linearGradient
        id="first-light-daybreak"
        gradientUnits="userSpaceOnUse"
        x2="0"
        y2="440"
      >
        <stop stop-color="#f9e4b3" />
        <stop
          offset=".46"
          stop-color="#fff0c4"
        />
        <stop
          offset="1"
          stop-color="#ffc47e"
        />
      </linearGradient>

      <linearGradient
        id="first-light-sunlight"
        x2=".16"
        y2=".87"
      >
        <stop stop-color="#ff803c" />
        <stop
          offset="1"
          stop-color="#ffba56"
        />
      </linearGradient>

      <radialGradient id="first-light-afterglow">
        <stop stop-color="#fffdc0" />
        <stop
          offset=".27"
          stop-color="#ffcf6a"
          stop-opacity=".93"
        />
        <stop
          offset=".54"
          stop-color="#ff7255"
          stop-opacity=".62"
        />
        <stop
          offset="1"
          stop-color="#ff788d"
          stop-opacity="0"
        />
      </radialGradient>
    </defs>

    <g clip-path="url(#first-light-skyline)">
      <rect
        x="-1420"
        y="-1200"
        width="3000"
        height="1646"
        fill="url(#first-light-daybreak)"
      />
      <rect
        class="predawn"
        x="-1420"
        y="-1200"
        width="3000"
        height="2200"
        fill="url(#first-light-predawn)"
      />
      <ellipse
        class="afterglow"
        cx="780"
        cy="273"
        rx="480"
        ry="295"
        fill="url(#first-light-afterglow)"
      />

      <!-- Match the sun in the daylight illustration at the end of its ascent. -->
      <g class="rising-sun">
        <circle
          cx="770"
          cy="201"
          r="117"
          fill="url(#first-light-sunlight)"
        />
        <circle
          class="sun-flare"
          cx="770"
          cy="201"
          r="117"
          fill="#fffac2"
        />
      </g>

      <path
        class="high-clouds"
        fill="#fff1cb"
        d="M484 164l95-4 14-4 10-1 12-6 36 1 21-5 17 1 16 6 23 2 4 4 92 3-63 2-81 1-45 5-16-3z
          m292 29 61-6 11-4 18-1 12-6 38-3 20-8 30-4 34 3v31l-49-2-22 3-70-5z
          M357 272l73-6 20-7 44-3 21-6 34 4 32-3 18 7-53 7-86 3z"
      />
    </g>

    <path
      class="summit-light"
      fill="#ffce87"
      d="M706 133l-14 22 5-2-9 14 4 2-14 10-10 22 3-18-12 4-10 21-14 4-27 42 6-20-14 23 54-79 15-6 7-17 16-6 5-12z
        M706 133l14 18 6 19 7 1 7 20-15-12-11-16z"
    />
  </svg>
</template>

<style src="~/assets/styles/first-light.css"></style>
