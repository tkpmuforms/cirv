import { motion } from "framer-motion";
import { Car, CreditCard, Users } from "lucide-react";

const STEPS = [
  {
    icon: Car,
    title: "List Your Car",
    description: "Share your vehicle when you're not using it and earn credits.",
  },
  {
    icon: Users,
    title: "Earn Credits",
    description: "Match with verified drivers in your area.",
  },
  {
    icon: CreditCard,
    title: "Book a Ride",
    description: "Use earned credits to drive other amazing cars.",
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-20">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Three simple steps to start sharing and driving
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">
          {STEPS.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-light">
                <step.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
              <p className="text-primary/70">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};