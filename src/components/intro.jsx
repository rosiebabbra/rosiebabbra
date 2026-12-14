export const Intro = ({ tagline = [] }) => {
  const [title, ...lines] = tagline;

  return (
    <div className="intro container">
      <h1 id="site-name">Rosie Babbra</h1>
      <p className="intro-title">{title}</p>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
};
