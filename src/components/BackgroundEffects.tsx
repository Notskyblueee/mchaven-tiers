export default function BackgroundEffects() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Minecraft background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{ backgroundImage: "url('/mc-bg.jpg')" }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/70" />
      
      {/* Floating particles - enhanced */}
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-primary/20 animate-pulse"
          style={{
            width: `${1 + Math.random() * 3}px`,
            height: `${1 + Math.random() * 3}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${3 + Math.random() * 4}s`,
          }}
        />
      ))}
      
      {/* Ambient glow spots */}
      <div className="absolute top-[10%] left-[15%] w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px]" />
      <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] bg-primary/6 rounded-full blur-[130px]" />
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/4 rounded-full blur-[200px]" />
      <div className="absolute top-[70%] left-[30%] w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[120px]" />
    </div>
  );
}
