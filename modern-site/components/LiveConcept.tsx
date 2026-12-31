/** A live website in a frame, scaled so its desktop layout fits the card. */
export function LiveConcept({ name, kind, text, url, tone }: { name: string; kind: string; text: string; url: string; tone: string }) {
  return (
    <article className="concept">
      <div className={"concept-view concept-" + tone}>
        <span className="concept-name" aria-hidden="true">{name}</span>
        <iframe title={`${name}, ${kind} website concept`} src={url} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
      </div>
      <h3>{name}</h3>
      <p className="concept-kind">{kind}</p>
      <p>{text}</p>
      <a className="link" href={url} target="_blank" rel="noreferrer">Open {name} in a new tab</a>
    </article>
  );
}
