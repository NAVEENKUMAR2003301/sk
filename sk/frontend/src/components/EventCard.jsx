import { motion } from "framer-motion";

export default function EventCard({ event, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group relative overflow-hidden rounded-2xl bg-white shadow-soft hover:shadow-lift transition-all duration-500"
    >
      <div className="relative overflow-hidden h-64">
        <img
          src={event.images?.[0] || "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800"}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent opacity-70 group-hover:opacity-90 transition" />
        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-gold text-navy text-xs font-bold uppercase tracking-wider">
          {event.category}
        </span>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-display text-xl font-semibold">{event.title}</h3>
          {event.description && (
            <p className="text-xs opacity-80 line-clamp-2 mt-1">{event.description}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}