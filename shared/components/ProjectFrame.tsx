import './ProjectFrame.css';

export function ProjectFrame({name, logo, children, className = ''}: {name: string; logo?: string; children: React.ReactNode; className?: string}) {
  return <span className={'project-frame ' + className}>
    <span className="project-frame-header" dir="ltr">
      <span className="project-frame-dots" aria-hidden="true"><i/><i/><i/></span>
      <span className="project-frame-title">{logo && <img src={logo} alt="" />}<b dir="auto">{name}</b></span>
    </span>
    {children}
  </span>;
}
