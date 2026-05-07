import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { useState } from "react";

interface GateButtonProps {
  icon: LucideIcon;
  label: string;
  sublabel?: string;
  onClick: () => Promise<void>;
  variant?: "primary" | "accent" | "secondary";
}

const GateButton = ({ icon: Icon, label, sublabel, onClick, variant = "accent" }: GateButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      await onClick();
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const variants = {
    primary: "gradient-primary shadow-glow-primary",
    accent: "gradient-accent shadow-glow",
    secondary: "bg-secondary text-secondary-foreground",
  };

  return (
    <motion.button
      onClick={handleClick}
      disabled={isLoading}
      className={`
        relative w-full p-6 rounded-2xl
        ${variant === "secondary" ? variants.secondary : `${variants[variant]} text-white`}
        transition-all duration-300
        disabled:opacity-70 disabled:cursor-not-allowed
        group overflow-hidden
      `}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Animated background pulse */}
      <motion.div
        className="absolute inset-0 bg-white/20 rounded-2xl"
        initial={{ scale: 0, opacity: 0 }}
        animate={isSuccess ? { scale: 2, opacity: [0.3, 0] } : {}}
        transition={{ duration: 0.6 }}
      />

      <div className="relative flex flex-col items-center gap-3">
        <motion.div
          animate={isLoading ? { rotate: 360 } : isSuccess ? { scale: [1, 1.2, 1] } : {}}
          transition={isLoading ? { duration: 1, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
        >
          <Icon className="w-12 h-12" strokeWidth={1.5} />
        </motion.div>
        
        <div className="text-center">
          <p className="text-lg font-semibold">{isSuccess ? "¡Abierto!" : label}</p>
          {sublabel && !isSuccess && (
            <p className="text-sm opacity-80 mt-1">{sublabel}</p>
          )}
        </div>
      </div>

      {/* Hover shine effect */}
      <motion.div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: "linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)",
        }}
      />
    </motion.button>
  );
};

export default GateButton;
