// Original line drawing for the public page, using the same inks as the catalogue.
export function Workshop() {
  const ink = "var(--color-ink)";
  const gold = "var(--color-brand)";
  const paper = "var(--color-paper)";
  const steel = "var(--color-steel)";
  return (
    <svg
      viewBox="0 0 500 338"
      aria-hidden
      fill={paper}
      stroke={ink}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.25" fill={ink} stroke="none" />
        </pattern>
      </defs>
      <ellipse cx="273" cy="309" rx="183" ry="12" fill="url(#dots)" stroke="none" />
      <g transform="rotate(-11 270 167)">
        <path d="M37 85H143V96H37L24 90Z" fill={steel} />
        <path d="M46 86l6 9m9-9 6 9m9-9 6 9m9-9 6 9" strokeWidth="3" />
        <path d="M110 76l50-13h56v54h-56l-50-12Z" fill={ink} />
        <path d="M124 78v25m11-28v31m11-34v37" stroke={steel} strokeWidth="3" />
        <rect x="163" y="52" width="44" height="77" rx="6" fill={steel} />
        <path d="M174 56v13m11-13v8m10-8v13M174 125v-13m11 13v-8m10 8v-13" />
        <path d="M255 126l-5 37q0 7 11 7h30l7-47Z" fill={ink} />
        <path
          d="M208 47h55l13-10h98q39 0 39 40v26q0 34-36 34h-24q-20 1-24 23l-13 80h-70l29-92q4-14-12-14h-55Z"
          fill={gold}
        />
        <path d="M213 115h45q43 0 35 33l-16 78h-25l23-78q4-14-12-14h-50Z" fill="url(#dots)" stroke="none" />
        <path d="M221 49v82m10-71h25l14-10h57" fill="none" strokeWidth="3" />
        <path d="M347 39q22 47 0 97h31q35 0 35-33V78q0-39-39-39Z" fill={ink} />
        <path d="M374 65h21m-17 12h20m-20 12h20m-22 12h20" stroke={steel} />
        <rect x="253" y="70" width="82" height="39" rx="19" fill={ink} />
        <circle cx="277" cy="89" r="10" stroke={gold} fill={ink} />
        <path d="M299 85h20m-20 9h12" stroke={gold} strokeWidth="3" />
        <path d="M307 149l-16 72h26l12-64q1-9 10-17h-17q-12 0-15 9Z" fill={ink} />
        <path d="M233 226h89l11 22H198l13-16Z" fill={gold} />
        <rect x="191" y="247" width="153" height="44" rx="9" fill={ink} />
        <rect x="207" y="254" width="42" height="21" rx="4" fill="var(--cat-ladders)" />
        <path d="M280 263h42m-42 9h42" stroke={steel} strokeWidth="3" />
      </g>
      <g transform="translate(52 207) rotate(9)">
        <path d="M55 46h101v21H55Z" fill={gold} />
        <path d="M101 47v9m12-9v5m12-5v9m12-9v5m18-6v27" />
        <path d="M0 33Q4 0 44 0t45 34v43H8Q0 77 0 68Z" fill="var(--cat-ladders)" />
        <circle cx="43" cy="38" r="26" fill={paper} />
        <circle cx="43" cy="38" r="14" fill="url(#dots)" />
        <path d="M9 68h69" />
      </g>
      <path d="M22 124l-13-9m15 25H6m19 17-14 10m413 6 11-18m3 32 19-9" fill="none" />
      <g transform="translate(417 255) rotate(-52)">
        <path d="M5 7h12v52l-6 10-6-10Z" fill={steel} />
        <path d="M0 0h22v10H0ZM2 26l18-6M2 37l18-6M2 48l18-6M2 59l18-6" />
      </g>
    </svg>
  );
}
