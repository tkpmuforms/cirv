import { motion } from "framer-motion";

export const Hero = () => {
  return (
    <section className="parallax-hero">
      <div className="absolute inset-0 bg-black/30 z-10" />
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80')",
          backgroundPosition: "center",
          backgroundSize: "cover"
        }}
      />
      
      <motion.div 
        className="container relative z-20 text-center text-white"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <motion.span 
          className="inline-block px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-sm mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Reimagining Car Sharing
        </motion.span>
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          Drive Different
        </h1>
        <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
          Experience premium cars through our innovative sharing platform.
          Earn credits, drive dreams.
        </p>
        <motion.button 
          className="premium-button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Start Sharing
        </motion.button>
      </motion.div>
    </section>
  );
};