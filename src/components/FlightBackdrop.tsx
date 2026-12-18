const PLANE_PATH =
  "M22 0C22 1.8 18 2.6 14 2.6L5 2.6L-6 19L-10 19L-4 2.6L-13 2.4L-18 8L-21 8L-18.5 0L-21 -8L-18 -8L-13 -2.4L-4 -2.6L-10 -19L-6 -19L5 -2.6L14 -2.6C18 -2.6 22 -1.8 22 0Z";

interface AnimatedFlight {
  d: string;
  color: string;
  dur: string;
  begin: string;
  scale: number;
  trailOuter: number;
  trailGlow: number;
  trailCore: number;
  keyTimeMid: string;
}

const DESKTOP_FLIGHTS: AnimatedFlight[] = [
  {
    d: "M-80 700C260 640 420 180 760 150S1260 200 1540 40",
    color: "var(--p1)",
    dur: "14s",
    begin: "-6s",
    scale: 1.5,
    trailOuter: 460,
    trailGlow: 253,
    trailCore: 161,
    keyTimeMid: "0.6849",
  },
  {
    d: "M1520 560C1180 520 1040 780 700 760S200 420 -90 300",
    color: "var(--p2)",
    dur: "18s",
    begin: "-9s",
    scale: 1.25,
    trailOuter: 420,
    trailGlow: 231,
    trailCore: 147,
    keyTimeMid: "0.7042",
  },
  {
    d: "M-90 200C160 200 300 330 460 430S1150 760 1540 820",
    color: "var(--p3)",
    dur: "22s",
    begin: "-5s",
    scale: 1.0,
    trailOuter: 380,
    trailGlow: 209,
    trailCore: 133,
    keyTimeMid: "0.7246",
  },
  {
    d: "M1520 190C1240 320 980 90 660 230S180 820 -90 850",
    color: "var(--p4)",
    dur: "26s",
    begin: "-17s",
    scale: 1.15,
    trailOuter: 440,
    trailGlow: 242,
    trailCore: 154,
    keyTimeMid: "0.6944",
  },
  {
    d: "M240 990C300 700 620 620 900 640S1300 440 1400 -90",
    color: "var(--p1)",
    dur: "30s",
    begin: "-12s",
    scale: 0.8,
    trailOuter: 300,
    trailGlow: 165,
    trailCore: 105,
    keyTimeMid: "0.7692",
  },
];

const MOBILE_FLIGHTS: AnimatedFlight[] = [
  {
    d: "M-60 110C60 20 200 10 450 70",
    color: "var(--p1)",
    dur: "11s",
    begin: "-5.5s",
    scale: 0.75,
    trailOuter: 300,
    trailGlow: 165,
    trailCore: 105,
    keyTimeMid: "0.7692",
  },
  {
    d: "M450 330C300 420 120 640 -60 700",
    color: "var(--p2)",
    dur: "15s",
    begin: "-7s",
    scale: 0.6,
    trailOuter: 320,
    trailGlow: 176,
    trailCore: 112,
    keyTimeMid: "0.7576",
  },
  {
    d: "M-60 930C80 860 250 930 450 840",
    color: "var(--p3)",
    dur: "13s",
    begin: "-6s",
    scale: 0.7,
    trailOuter: 300,
    trailGlow: 165,
    trailCore: 105,
    keyTimeMid: "0.7692",
  },
  {
    d: "M450 560C320 600 390 760 -60 800",
    color: "var(--p4)",
    dur: "19s",
    begin: "-4s",
    scale: 0.6,
    trailOuter: 320,
    trailGlow: 176,
    trailCore: 112,
    keyTimeMid: "0.7576",
  },
];

const STILL_FLIGHTS = [
  {
    d: "M-80 700C260 640 420 180 760 150S1260 200 1540 40",
    color: "var(--p1)",
    transform: "translate(760 150) rotate(-8) scale(1.5)",
  },
  {
    d: "M1520 560C1180 520 1040 780 700 760S200 420 -90 300",
    color: "var(--p2)",
    transform: "translate(1000 700) rotate(155) scale(1.25)",
  },
  {
    d: "M-90 200C160 200 300 330 460 430S1150 760 1540 820",
    color: "var(--p3)",
    transform: "translate(330 340) rotate(35) scale(1.0)",
  },
  {
    d: "M1520 190C1240 320 980 90 660 230S180 820 -90 850",
    color: "var(--p4)",
    transform: "translate(660 230) rotate(160) scale(1.15)",
  },
  {
    d: "M240 990C300 700 620 620 900 640S1300 440 1400 -90",
    color: "var(--p1)",
    transform: "translate(900 640) rotate(-6) scale(0.8)",
  },
];

function renderAnimatedFlight(flight: AnimatedFlight, key: string) {
  const toOuter = -1000;
  const toGlow = -(1000 + (flight.trailOuter - flight.trailGlow));
  const toCore = -(1000 + (flight.trailOuter - flight.trailCore));

  return (
    <g key={key}>
      <path
        d={flight.d}
        fill="none"
        style={{ stroke: flight.color }}
        strokeWidth="1.2"
        strokeDasharray="2 10"
        opacity="0.28"
      />
      <path
        d={flight.d}
        pathLength={1000}
        fill="none"
        style={{ stroke: flight.color }}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.3"
        strokeDasharray={`${flight.trailOuter} 3000`}
        strokeDashoffset={flight.trailOuter}
      >
        <animate
          attributeName="stroke-dashoffset"
          from={String(flight.trailOuter)}
          to={String(toOuter)}
          dur={flight.dur}
          begin={flight.begin}
          repeatCount="indefinite"
        />
      </path>
      <path
        d={flight.d}
        pathLength={1000}
        fill="none"
        style={{ stroke: flight.color }}
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.14"
        strokeDasharray={`${flight.trailGlow} 3000`}
        strokeDashoffset={flight.trailGlow}
      >
        <animate
          attributeName="stroke-dashoffset"
          from={String(flight.trailGlow)}
          to={String(toGlow)}
          dur={flight.dur}
          begin={flight.begin}
          repeatCount="indefinite"
        />
      </path>
      <path
        d={flight.d}
        pathLength={1000}
        fill="none"
        style={{ stroke: flight.color }}
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.95"
        strokeDasharray={`${flight.trailCore} 3000`}
        strokeDashoffset={flight.trailCore}
      >
        <animate
          attributeName="stroke-dashoffset"
          from={String(flight.trailCore)}
          to={String(toCore)}
          dur={flight.dur}
          begin={flight.begin}
          repeatCount="indefinite"
        />
      </path>
      <g>
        <g transform={`scale(${flight.scale})`}>
          <path d={PLANE_PATH} style={{ fill: flight.color }} />
        </g>
        <animateMotion
          path={flight.d}
          dur={flight.dur}
          begin={flight.begin}
          repeatCount="indefinite"
          rotate="auto"
          calcMode="linear"
          keyPoints="0;1;1"
          keyTimes={`0;${flight.keyTimeMid};1`}
        />
      </g>
    </g>
  );
}

export default function FlightBackdrop() {
  return (
    <>
      <div className="backdrop-fixed" aria-hidden="true">
        <svg
          className="bg-svg desk"
          aria-hidden="true"
          viewBox="0 0 1440 960"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="1200" cy="420" r="140" fill="none" className="radar-ring" />
          <circle cx="1200" cy="420" r="260" fill="none" className="radar-ring" />
          <circle cx="1200" cy="420" r="400" fill="none" className="radar-ring" />
          <circle cx="1200" cy="420" r="560" fill="none" className="radar-ring" />
        </svg>

        <div className="planes-moving" aria-hidden="true">
          <svg
            className="bg-svg desk"
            viewBox="0 0 1440 960"
            preserveAspectRatio="xMidYMid slice"
          >
            {DESKTOP_FLIGHTS.map((flight, index) =>
              renderAnimatedFlight(flight, `desk-${index}`),
            )}
          </svg>

          <svg
            className="bg-svg mob"
            viewBox="0 0 390 960"
            preserveAspectRatio="xMidYMid slice"
          >
            {MOBILE_FLIGHTS.map((flight, index) =>
              renderAnimatedFlight(flight, `mob-${index}`),
            )}
          </svg>
        </div>

        <div className="planes-still" aria-hidden="true">
          <svg
            className="bg-svg desk"
            viewBox="0 0 1440 960"
            preserveAspectRatio="xMidYMid slice"
          >
            {STILL_FLIGHTS.map((flight, index) => (
              <g key={`still-${index}`}>
                <path
                  d={flight.d}
                  fill="none"
                  style={{ stroke: flight.color }}
                  strokeWidth="2"
                  strokeDasharray="2 10"
                  opacity="0.5"
                />
                <g transform={flight.transform}>
                  <path d={PLANE_PATH} style={{ fill: flight.color }} />
                </g>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <svg
        className="bottom-bar"
        aria-hidden="true"
        width="1600"
        height="27"
        viewBox="0 0 1600 27"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M1600 0H0V27H1600V0Z" fill="url(#paint0_linear_4826_40)" />
        <defs>
          <linearGradient
            id="paint0_linear_4826_40"
            x1="0"
            y1="13.5"
            x2="1600"
            y2="13.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#10C658" />
            <stop offset="1" stopColor="#EAC315" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
}
