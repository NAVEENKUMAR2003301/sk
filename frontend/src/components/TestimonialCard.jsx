import { motion } from "framer-motion";

export default function TestimonialCard({ t, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="bg-white p-7 rounded-2xl shadow-soft hover:shadow-lift transition-all duration-500 border border-navy/5"
    >
      <div className="text-gold text-xl mb-3">
        {"★".repeat(t.rating)}
        <span className="text-navy/20">{"★".repeat(5 - t.rating)}</span>
      </div>
      <p className="italic text-navy/80 leading-relaxed text-sm">"{t.message}"</p>
      <div className="flex items-center gap-3 mt-5 pt-4 border-t border-navy/10">
        <div className="w-10 h-10 rounded-full bg-gold-shine flex items-center justify-center text-navy font-bold">
          {t.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-navy text-sm">{t.name}</p>
          {t.role && <p className="text-xs opacity-60">{t.role}</p>}
        </div>
      </div>
    </motion.div>
  );
}