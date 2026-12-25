import { useRef } from 'react';

/** Native dialog, so Escape, focus trapping, and focus return come with the browser. */
export function Lightbox({ src, alt, caption }) {
  const ref = useRef(null);
  return (
    <figure className="diagram">
      <button type="button" onClick={() => ref.current.showModal()} aria-label="Enlarge architecture diagram"><img src={src} alt={alt} loading="lazy" /></button>
      <figcaption>{caption}. Select the diagram to enlarge it.</figcaption>
      <dialog ref={ref} onClick={() => ref.current.close()} aria-label={alt}>
        <img src={src} alt="" /><button type="button">Close</button>
      </dialog>
    </figure>
  );
}
