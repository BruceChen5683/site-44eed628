import {inline} from '@/components/Layout';

// Keep Chinese article paragraphs together on the kit's feature track.
export function ArticleBody({text}: {text: string}) {
  return <div className="ss-point">
    {text.split(/\n{2,}/).filter(block => block.trim()).map((block, index) =>
      <p key={index}>{inline(block)}</p>)}
  </div>;
}
