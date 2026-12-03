import { motion } from 'motion/react';
import { Construction, Check } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { PageHeader } from './PageHeader';
import { fadeUp, staggerContainer } from '@/lib/motion';
import { getModule } from '@/routes/modules';

/**
 * Honest placeholder: no fake data, no fake buttons. Clearly says the module is not built yet
 * and lists what is planned. Replace usage with the real page when you implement a module.
 */
export function PlaceholderPage({ moduleKey }: { moduleKey: string }) {
  const module = getModule(moduleKey);
  const Icon = module.icon;
  return (
    <div>
      <PageHeader
        title={module.label}
        description={module.description}
        actions={<Badge tone="accent">Coming soon</Badge>}
      />
      <Card className="p-8 sm:p-12">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="bg-sage-light text-primary mb-5 flex h-16 w-16 items-center justify-center rounded-2xl">
            <Icon className="h-7 w-7" />
          </div>
          <div className="text-muted mb-2 flex items-center gap-2 text-sm font-semibold">
            <Construction className="h-4 w-4" /> Placeholder module - not implemented yet
          </div>
          <h2 className="text-ink text-xl font-bold">{module.label} is on the roadmap</h2>
          <p className="text-muted mt-2 text-sm">
            This page only reserves the route, navigation and folder structure. The features below are planned
            and are not available yet.
          </p>
          <motion.ul
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2"
          >
            {module.planned.map((feature) => (
              <motion.li
                key={feature}
                variants={fadeUp}
                className="border-line bg-canvas/60 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm"
              >
                <Check className="text-sage mt-0.5 h-4 w-4 shrink-0" />
                <span className="text-ink font-medium">{feature}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </Card>
    </div>
  );
}
