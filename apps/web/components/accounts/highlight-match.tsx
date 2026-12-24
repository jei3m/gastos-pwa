export function HighlightMatch({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  const match = query.trim();

  if (!match) return <>{text}</>;

  const index = text
    .toLowerCase()
    .indexOf(match.toLowerCase());

  if (index === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-primary px-0.5 text-inherit">
        {text.slice(index, index + match.length)}
      </mark>
      {text.slice(index + match.length)}
    </>
  );
}
