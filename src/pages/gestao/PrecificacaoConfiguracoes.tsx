import { motion } from "framer-motion";
import PricingSettings from "@/components/precificacao/PricingSettings";
import PricingProducts from "@/components/precificacao/PricingProducts";
import PricingFixedCosts from "@/components/precificacao/PricingFixedCosts";

export default function PrecificacaoConfiguracoes() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 pt-4">
        <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-white">
          <span>Configurações do </span>
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "var(--brand-highlight)" }}
          >
            Cálculo
          </span>
        </h1>
        <p className="text-sm text-white/80 max-w-lg leading-relaxed">
          Defina seus parâmetros para que o simulador calcule com precisão.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <PricingSettings />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <PricingFixedCosts />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <PricingProducts />
      </motion.div>
    </div>
  );
}
