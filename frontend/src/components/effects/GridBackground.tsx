export function GridBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#0d0d0f]">
      <div 
        className="absolute inset-0 z-0 opacity-50" 
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          backgroundPosition: 'center top'
        }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#0d0d0f] via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#0d0d0f]/50 to-[#0d0d0f] pointer-events-none" />
    </div>
  );
}
