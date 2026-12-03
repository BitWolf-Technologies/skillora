import {
  Code2,
  Figma,
  BarChart3,
  Camera,
  Megaphone,
  MessagesSquare,
  Briefcase,
  Leaf,
} from "lucide-react";
export function CourseArt({
  art = "design",
  color = "violet",
  small = false,
}: {
  art?: string;
  color?: string;
  small?: boolean;
}) {
  const Icon = (
    {
      code: Code2,
      figma: Figma,
      data: BarChart3,
      photo: Camera,
      marketing: Megaphone,
      communication: MessagesSquare,
      business: Briefcase,
      growth: Leaf,
    } as any
  )[art];
  return (
    <div
      className={`course-art art-${color} ${small ? "art-small" : ""}`}
      aria-hidden="true"
    >
      <div className="art-grid" />
      {Icon ? (
        <>
          <span className="art-tile tile-back" />
          <span className="art-tile">
            <Icon strokeWidth={1.6} />
          </span>
          <span className="art-spark">✦</span>
          <span className="art-dot" />
        </>
      ) : (
        <>
          <div className="design-disc disc-one" />
          <div className="design-disc disc-two" />
          <div className="design-disc disc-three" />
          <div className="design-lines" />
          <span className="art-spark">✦</span>
        </>
      )}
      <span className="art-caption">
        {(
          {
            design: "MAKE IT SYSTEMATIC",
            code: "BUILD SOMETHING GREAT",
            marketing: "IDEAS THAT CONNECT",
            business: "GROW WITH PURPOSE",
            figma: "FROM IDEA TO INTERFACE",
            data: "FIND THE STORY",
            communication: "MAKE YOURSELF HEARD",
            photo: "A DIFFERENT PERSPECTIVE",
            growth: "A LITTLE BETTER, EVERY DAY",
          } as any
        )[art] || "STAY CURIOUS"}
      </span>
    </div>
  );
}
export function HeroArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 400 250"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="228" cy="215" rx="138" ry="16" fill="#DDD4F6" />
      <path d="M100 80L240 42L342 100L199 143Z" fill="#4C1D95" />
      <path d="M100 80V123L199 181V143Z" fill="#8C6BCB" />
      <path d="M199 143L342 100V143L199 181Z" fill="#6546A6" />
      <path d="M119 125L243 90L325 138L201 174Z" fill="#F7F3FF" />
      <path d="M119 125V146L201 195V174Z" fill="#C4B0EC" />
      <path d="M201 174L325 138V158L201 195Z" fill="#A486D7" />
      <path d="M128 153L244 121L312 162L197 197Z" fill="#FBBF24" />
      <path d="M128 153V171L197 213V197Z" fill="#FFD68C" />
      <path d="M197 197L312 162V179L197 213Z" fill="#DE942D" />
      <path d="M178 77L234 40L289 72L232 109Z" fill="#7C3AED" />
      <path d="M232 109L289 72L286 94L232 129L181 100L178 77Z" fill="#5325AC" />
      <path d="M161 52L231 14L311 48L238 89Z" fill="#4C1D95" />
      <path d="M238 89L311 48" stroke="#A48AC8" strokeWidth="2" />
      <path d="M305 52V104" stroke="#FBBF24" strokeWidth="3" />
      <path d="M301 101L309 101L312 116L299 116Z" fill="#FBBF24" />
      <rect
        x="73"
        y="132"
        width="45"
        height="47"
        rx="9"
        transform="rotate(-12 73 132)"
        fill="white"
      />
      <path
        d="M87 153L94 159L104 144"
        stroke="#7C3AED"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="337" cy="39" r="17" fill="#F5BD59" />
      <path d="M337 30V48M328 39H346" stroke="white" strokeWidth="2" />
      <path
        d="M78 56L82 67L94 71L82 75L78 86L74 75L62 71L74 67Z"
        fill="#9C7DD3"
      />
      <circle cx="133" cy="30" r="4" fill="#A48AC8" />
      <circle cx="352" cy="176" r="5" fill="#A48AC8" />
      <path
        d="M53 184L64 178M55 193L69 191"
        stroke="#A48AC8"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
