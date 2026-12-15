export default function BackdropArtwork() {
  return (
    <div className="backdrop-artwork" aria-hidden="true">
      <svg
        className="backdrop-corner backdrop-tl"
        viewBox="0 0 420 340"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0 H390 C310 24 270 110 190 148 C110 186 76 268 0 320 Z"
          fill="var(--wave-1)"
        />
        <path
          d="M0 0 H310 C250 56 204 118 134 156 C78 186 42 232 0 264 Z"
          fill="var(--wave-2)"
        />
        <path
          d="M365 0 C286 44 252 128 168 172 C104 206 52 250 0 304"
          stroke="var(--wave-line)"
          strokeWidth="1"
        />
      </svg>

      <svg
        className="backdrop-corner backdrop-tr"
        viewBox="0 0 420 340"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M420 0 H34 C118 32 162 114 238 152 C312 188 358 258 420 318 Z"
          fill="var(--wave-1)"
        />
        <path
          d="M420 0 H116 C178 58 228 120 296 156 C348 184 384 226 420 258 Z"
          fill="var(--wave-2)"
        />
        <path
          d="M64 0 C142 46 184 130 262 174 C324 210 374 252 420 302"
          stroke="var(--wave-line)"
          strokeWidth="1"
        />
      </svg>

      <svg
        className="backdrop-corner backdrop-bl"
        viewBox="0 0 420 340"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 340 H386 C302 310 258 228 182 190 C108 152 64 82 0 28 Z"
          fill="var(--wave-1)"
        />
        <path
          d="M0 340 H304 C244 282 194 220 126 184 C74 156 38 114 0 82 Z"
          fill="var(--wave-2)"
        />
        <path
          d="M360 340 C282 294 240 210 162 166 C100 130 48 88 0 38"
          stroke="var(--wave-line)"
          strokeWidth="1"
        />
      </svg>

      <svg
        className="backdrop-corner backdrop-br"
        viewBox="0 0 420 340"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M420 340 H30 C114 312 158 226 234 188 C308 150 356 80 420 24 Z"
          fill="var(--wave-1)"
        />
        <path
          d="M420 340 H114 C174 284 222 222 290 186 C342 158 380 116 420 84 Z"
          fill="var(--wave-2)"
        />
        <path
          d="M58 340 C138 294 180 212 258 168 C320 132 372 90 420 40"
          stroke="var(--wave-line)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
