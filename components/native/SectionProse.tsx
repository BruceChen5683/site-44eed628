import {inline} from '@/components/Layout';

// Use the section's feature column for full-width Chinese characters.
export function SectionProse({children}: {children: string}) {
  return <div className="ss-point">
    {children.split(/\n{2,}/).filter(text => text.trim()).map((text, index) =>
      <p key={index}>{inline(text)}</p>
    )}
  </div>;
}
