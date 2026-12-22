/** An original illustration of the Istanbul skyline (Galata tower, a domed mosque with minarets, a ferry) in the brand colours. */
export function IstanbulScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 560" className={className} role="img" aria-label="تصویر خط افق استانبول" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe9f6" /><stop offset=".55" stopColor="#fdeef0" /><stop offset="1" stopColor="#fff6ef" /></linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b3f74" /><stop offset="1" stopColor="#041a31" /></linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ef4656" /><stop offset="1" stopColor="#d62738" /></linearGradient>
      </defs>
      <rect width="600" height="560" fill="url(#sky)" />
      {/* clouds */}
      <g fill="#fff" opacity=".85"><ellipse cx="110" cy="90" rx="52" ry="13" /><ellipse cx="148" cy="80" rx="34" ry="12" /><ellipse cx="480" cy="130" rx="60" ry="14" /><ellipse cx="520" cy="119" rx="34" ry="11" /></g>
      {/* sun */}
      <circle cx="372" cy="235" r="105" fill="url(#sun)" />
      <circle cx="372" cy="235" r="130" fill="none" stroke="#d62738" strokeOpacity=".18" strokeWidth="2" />
      <circle cx="372" cy="235" r="158" fill="none" stroke="#d62738" strokeOpacity=".10" strokeWidth="2" />
      {/* birds */}
      <g fill="none" stroke="#062c51" strokeWidth="2" strokeLinecap="round" opacity=".55"><path d="M205 150q8-9 16 0q8-9 16 0" /><path d="M255 118q6-7 12 0q6-7 12 0" /></g>
      {/* far hills of houses */}
      <path d="M0 420V372h26v-18h22v18h24v-26h20v26h30v-14h22v14h30v-22h18v22h26v-12h24v12H600v-8h-26v-20h-22v20h-26v-30h-20v30h-34v-14h-22v14h-30v-22h-20v22H0z" fill="#0b3f74" opacity=".22" />
      {/* Galata tower */}
      <g fill="#062c51">
        <rect x="88" y="318" width="34" height="104" /><rect x="84" y="311" width="42" height="9" rx="2" /><rect x="92" y="284" width="26" height="28" />
        <polygon points="90,284 120,284 105,243" /><rect x="103" y="232" width="4" height="14" />
      </g>
      <g fill="#fdeef0"><rect x="100" y="330" width="4" height="9" rx="2" /><rect x="108" y="330" width="4" height="9" rx="2" /><rect x="100" y="352" width="4" height="9" rx="2" /><rect x="108" y="352" width="4" height="9" rx="2" /><rect x="100" y="293" width="4" height="9" rx="2" /><rect x="108" y="293" width="4" height="9" rx="2" /></g>
      {/* mosque */}
      <g fill="#062c51">
        <rect x="262" y="360" width="262" height="62" /><rect x="293" y="336" width="174" height="40" />
        <path d="M290 365a85 85 0 0 1 170 0z" transform="translate(5 -22)" />
        <path d="M237 392a42 42 0 0 1 84 0z" transform="translate(40 -26)" /><path d="M237 392a42 42 0 0 1 84 0z" transform="translate(214 -26)" />
        <rect x="372" y="236" width="4" height="22" /><circle cx="374" cy="233" r="5" />
        {/* minarets */}
        <rect x="228" y="270" width="10" height="152" /><rect x="223" y="318" width="20" height="6" rx="2" /><polygon points="227,270 239,270 233,236" />
        <rect x="548" y="270" width="10" height="152" /><rect x="543" y="318" width="20" height="6" rx="2" /><polygon points="547,270 559,270 553,236" />
        <rect x="268" y="318" width="8" height="104" /><polygon points="267,318 277,318 272,292" />
        <rect x="508" y="318" width="8" height="104" /><polygon points="507,318 517,318 512,292" />
      </g>
      <g fill="#fdeef0" opacity=".9">{[300, 330, 360, 390, 420, 450, 480].map((x) => <rect key={x} x={x} y="388" width="9" height="20" rx="4.5" />)}</g>
      {/* near shore */}
      <path d="M0 440V410h40v-14h26v14h30v-10h24v10h60v30z" fill="#041a31" /><path d="M520 440V404h28v-12h24v12h28v36z" fill="#041a31" />
      {/* sea */}
      <rect y="422" width="600" height="138" fill="url(#sea)" />
      <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".22" fill="none">
        <path d="M40 452q14-7 28 0t28 0" /><path d="M150 478q18-8 36 0t36 0" /><path d="M300 462q16-7 32 0t32 0" /><path d="M450 492q18-8 36 0t36 0" /><path d="M60 520q20-8 40 0t40 0" /><path d="M250 524q20-8 40 0t40 0" />
      </g>
      <path d="M372 440v96M340 448v78M404 448v78" stroke="#ef4656" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
      {/* ferry */}
      <g><path d="M404 478h112l-14 20h-88z" fill="#fff" /><rect x="430" y="462" width="56" height="16" rx="3" fill="#fff" /><rect x="450" y="450" width="10" height="14" fill="#d62738" /><rect x="410" y="484" width="100" height="3" fill="#d62738" />
        <g fill="#0b3f74">{[436, 450, 464, 478].map((x) => <rect key={x} x={x} y="466" width="8" height="6" rx="1.5" />)}</g></g>
    </svg>
  );
}
