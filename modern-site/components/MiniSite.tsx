import type { Template } from "@/lib/templates";

export const art: Record<Template["id"], React.ReactNode> = {
  // A plate from above
  serein: (
    <svg viewBox="0 0 400 400">
      <circle cx="205" cy="208" r="180" fill="#1b2418" opacity=".5" /><circle cx="200" cy="200" r="180" fill="#efe6d2" /><circle cx="200" cy="200" r="132" fill="#e4d8bd" /><circle cx="200" cy="200" r="126" fill="#f6efdf" />
      <path d="M118 214c20-62 92-88 150-52-18 74-92 98-150 52Z" fill="#6f8747" /><path d="M122 212c50-6 96-20 140-48" stroke="#445a2a" strokeWidth="4" fill="none" />
      <path d="M160 270c-8-46 30-82 84-72 10 50-28 88-84 72Z" fill="#8fa35c" /><path d="M164 266c20-28 44-48 76-64" stroke="#5a7038" strokeWidth="4" fill="none" />
      <circle cx="246" cy="236" r="26" fill="#d9542f" /><circle cx="239" cy="229" r="8" fill="#f1906a" /><circle cx="216" cy="266" r="17" fill="#e26c3d" /><circle cx="211" cy="261" r="5" fill="#f6b08c" />
      <circle cx="170" cy="164" r="13" fill="#efb53c" /><circle cx="196" cy="146" r="8" fill="#efb53c" /><circle cx="272" cy="198" r="7" fill="#efb53c" /><circle cx="146" cy="244" r="5" fill="#445a2a" /><circle cx="256" cy="276" r="4" fill="#445a2a" />
    </svg>
  ),
  // An alloy wheel
  torque: (
    <svg viewBox="0 0 400 400">
      <circle cx="200" cy="200" r="190" fill="#17181a" /><circle cx="200" cy="200" r="176" fill="none" stroke="#2b2d31" strokeWidth="14" strokeDasharray="10 7" /><circle cx="200" cy="200" r="142" fill="#0d0e0f" /><circle cx="200" cy="200" r="136" fill="none" stroke="#cfd2d6" strokeWidth="9" />
      <path d="M262 92a126 126 0 0 1 46 48l-34 20a86 86 0 0 0-32-33Z" fill="#ff5a1f" />
      {[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a} 200 200)`}><path d="M184 186 176 70h20l4 84 4-84h20l-8 116Z" fill="#d9dce0" /><path d="M200 154l4-84h20l-8 116h-16Z" fill="#a9adb4" /></g>)}
      <circle cx="200" cy="200" r="34" fill="#eceef0" /><circle cx="200" cy="200" r="15" fill="#17181a" />{[36, 108, 180, 252, 324].map((a) => <circle key={a} cx="200" cy="176" r="4" fill="#17181a" transform={`rotate(${a} 200 200)`} />)}
    </svg>
  ),
  // Vessels on a shelf
  formfield: (
    <svg viewBox="0 0 400 400">
      <circle cx="286" cy="112" r="62" fill="#ffd34e" />
      <path d="M74 340c-34-40-34-112 6-142 10-8 10-20 8-34h48c-2 14-2 26 8 34 40 30 40 102 6 142Z" fill="#2348c7" /><path d="M126 164h10c-2 14-2 26 8 34 40 30 40 102 6 142h-30c30-44 30-104 2-142-8-10-6-22 4-34Z" fill="#17329a" />
      <path d="M196 340V226c0-8 6-14 14-14h72c8 0 14 6 14 14v114Z" fill="#f05d3e" /><path d="M296 244c42-4 42 62 0 58" fill="none" stroke="#f05d3e" strokeWidth="15" /><path d="M268 212h14c8 0 14 6 14 14v114h-28Z" fill="#cf4528" />
      <path d="M112 164C108 110 84 86 58 74c-2 38 18 70 54 90ZM112 164c2-50 20-88 52-108 10 42-10 86-52 108Z" fill="#2c7a57" /><path d="M20 340h360v14H20z" fill="#16204a" />
    </svg>
  ),
  // A mirror and comb
  morrow: (
    <svg viewBox="0 0 400 400">
      <path d="M84 384V186a116 116 0 0 1 232 0v198Z" fill="#7a2f4c" /><path d="M102 384V188a98 98 0 0 1 196 0v196Z" fill="#f4c8bb" /><path d="M146 384 298 214v82l-76 88Z" fill="#fbe3da" /><path d="M102 306 216 178l22 14-136 152Z" fill="#fbe3da" />
      <path d="M258 384c4-70-4-92 10-126 12-30 54-34 68-4 12 28-2 62-6 130Z" fill="#c4577a" /><path d="M296 246c-6-60 6-104 38-138 14 52 6 102-22 140ZM290 248c-28-28-40-62-36-104 36 26 52 60 48 104Z" fill="#4e6b4b" />
    </svg>
  ),
  // Stacked cartons
  northline: (
    <svg viewBox="0 0 400 400">
      {[[200, 214, 1], [200, 106, .92], [106, 268, .92], [294, 268, .92], [200, 322, .92]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0-54 94 0 0 54-94 0Z" fill={i === 1 ? "#ffcb2e" : "#dfe6ea"} /><path d="M-94 0 0 54v52l-94-54Z" fill={i === 1 ? "#e0a800" : "#9fb2bd"} /><path d="M94 0 0 54v52l94-54Z" fill={i === 1 ? "#f2b90f" : "#c0ced6"} /><path d="M-20-42 74 12v24l-10-6V18L-30-36Z" fill={i === 1 ? "#fff" : "#0c5a6b"} opacity=".9" />
        </g>
      ))}
    </svg>
  ),
};

/** A miniature of the concept's home page. Everything inside scales with its width. */
export function MiniSite({ item }: { item: Template }) {
  return (
    <div className={"mini mini-" + item.id}>
      <div className="mini-page">
        <div className="mini-nav"><b>{item.name}</b><span>{item.pages.slice(1, 4).map((page) => <i key={page}>{page}</i>)}</span></div>
        <div className="mini-hero"><div><p className="mini-title">{item.headline}</p><p className="mini-sub">{item.sub}</p><span className="mini-cta">{item.cta}</span></div><div className="mini-art" aria-hidden="true">{art[item.id]}</div></div>
        <div className="mini-more">{item.features.map((feature) => <span key={feature}>{feature}</span>)}</div>
        <div className="mini-foot"><b>{item.name}</b><i>{item.pages[item.pages.length - 1]}</i></div>
      </div>
    </div>
  );
}
