const orbit = { x: 218, y: 120, radius: 83 };

export function normalize(angle) {
  return ((angle % 360) + 360) % 360;
}

export function illumination(angle) {
  return (1 - Math.cos(angle * Math.PI / 180)) / 2;
}

export function phaseMarkup(id, angle = 0) {
  return `<svg class="phase-art" viewBox="0 0 100 100" aria-hidden="true" data-phase="${id}">
    <defs>
      <radialGradient id="${id}-gold" cx="32%" cy="25%" r="78%">
        <stop offset="0" stop-color="#fff0aa"/><stop offset="1" stop-color="#ffca59"/>
      </radialGradient>
      <clipPath id="${id}-clip"><path d="${litPath(angle)}"/></clipPath>
    </defs>
    <circle cx="50" cy="50" r="45" fill="#42446e" stroke="#73779d" stroke-width="1.5"/>
    <g clip-path="url(#${id}-clip)">
      <circle cx="50" cy="50" r="45" fill="url(#${id}-gold)"/>
      <g fill="#c78d39" opacity=".24">
        <ellipse cx="32" cy="30" rx="10" ry="7" transform="rotate(-22 32 30)"/>
        <circle cx="66" cy="34" r="6"/><circle cx="73" cy="63" r="11"/>
        <circle cx="45" cy="71" r="6"/><circle cx="22" cy="51" r="4"/>
        <circle cx="61" cy="55" r="3"/><circle cx="51" cy="18" r="3"/>
        <circle cx="86" cy="49" r="3.5"/><circle cx="57" cy="83" r="4"/>
      </g>
    </g>
  </svg>`;
}

function litPath(angle) {
  const fraction = illumination(angle);
  const middle = Math.cos(angle * Math.PI / 180);
  const outerSweep = normalize(angle) <= 180 ? 1 : 0;
  const innerSweep = middle >= 0 ? 1 - outerSweep : outerSweep;
  if (fraction < 0.00001) return 'M50 5Z';
  return `M50 5 A45 45 0 0 ${outerSweep} 50 95 A${Math.abs(middle) * 45} 45 0 0 ${innerSweep} 50 5Z`;
}

function orbitPosition(angle) {
  const radians = angle * Math.PI / 180;
  return [orbit.x - orbit.radius * Math.cos(radians), orbit.y - orbit.radius * Math.sin(radians)];
}

export function orbitMarkup(id, angle, interactive = false) {
  const [x, y] = orbitPosition(angle);
  return `<svg class="orbit-art${interactive ? ' interactive' : ''}" viewBox="0 0 344 237" data-orbit="${id}" aria-hidden="true">
    <defs>
      <radialGradient id="${id}-earth" cx="31%" cy="26%" r="79%"><stop stop-color="#9ce8ff"/><stop offset="1" stop-color="#397dde"/></radialGradient>
      <radialGradient id="${id}-sun"><stop stop-color="#fff1a0"/><stop offset="1" stop-color="#ffc34f"/></radialGradient>
      <clipPath id="${id}-globe"><circle cx="218" cy="120" r="29"/></clipPath>
      <marker id="${id}-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1l5 3-5 3" fill="none" stroke="#ffe087" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></marker>
    </defs>
    <g fill="#c5bff4" opacity=".75"><circle cx="26" cy="31" r="1.4"/><circle cx="96" cy="28" r="1"/><circle cx="158" cy="61" r="1.5"/><circle cx="271" cy="15" r="1.3"/><circle cx="321" cy="60" r="1.8"/><circle cx="325" cy="173" r="1.1"/><circle cx="282" cy="202" r="1.6"/><circle cx="161" cy="217" r="1.1"/><circle cx="101" cy="184" r="1.6"/><circle cx="29" cy="201" r="1.2"/><circle cx="291" cy="146" r="1.2"/></g>
    <circle cx="218" cy="120" r="83" fill="none" stroke="#b2abdf" stroke-width="1.5" stroke-dasharray="4 6" opacity=".82"/>
    <g stroke="#ffe087" stroke-width="1.6" stroke-linecap="round" opacity=".9" marker-end="url(#${id}-arrow)"><path d="M79 94h39"/><path d="M86 120h34"/><path d="M79 146h39"/></g>
    <text x="99" y="77" text-anchor="middle" fill="#ffe49a">Свет</text>
    <circle cx="43" cy="120" r="32" fill="#ffca60" opacity=".12"/><circle cx="43" cy="120" r="24" fill="url(#${id}-sun)"/>
    <text x="43" y="170" text-anchor="middle" fill="#fff0b3">Солнце</text>
    <circle cx="218" cy="120" r="29" fill="url(#${id}-earth)"/>
    <g clip-path="url(#${id}-globe)" fill="#a7e5ad"><path d="M194 99l17-7 11 6-6 9 4 5-8 6-1 9-8 2-7-7-7-2z"/><path d="M222 124l11-6 10 3 9 8-5 9-11-4-5 13-7 1-4-11z"/><path d="M231 91l12 5 4 12-8 2-8-7z"/></g>
    <text x="218" y="168" text-anchor="middle" fill="#ddebff">Земля</text>
    <g class="orbital-moon" transform="translate(${x} ${y})">
      ${interactive ? '<circle class="moon-grab-hint" r="20" fill="#ffda73" fill-opacity=".25" stroke="#ffe087" stroke-width="2.5"/>' : ''}
      <circle r="17" fill="#ffe38a" opacity=".25"/>
      <circle r="12.5" fill="#706f9a" stroke="#ffdf80" stroke-width="1"/>
      <path d="M0-12.5a12.5 12.5 0 0 0 0 25z" fill="#ffda73"/>
      <circle cx="-5" cy="-3" r="2.3" fill="#d49d46" opacity=".6"/>
      <circle cx="5" cy="5" r="2.5" fill="#50527f" opacity=".55"/>
    </g>
  </svg>`;
}

export function updateModel(orbitElement, phaseElement, angle) {
  const [x, y] = orbitPosition(angle);
  orbitElement.querySelector('.orbital-moon').setAttribute('transform', `translate(${x} ${y})`);
  phaseElement.querySelector('clipPath path').setAttribute('d', litPath(angle));
}

export function angleFromPointer(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const local = point.matrixTransform(svg.getScreenCTM().inverse());
  if (Math.hypot(local.x - orbit.x, local.y - orbit.y) < 25) return null;
  return normalize(Math.atan2(orbit.y - local.y, orbit.x - local.x) * 180 / Math.PI);
}
