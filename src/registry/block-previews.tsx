import type { ComponentType } from "react";
import BentoFocus from "@/components/blocks/bento-focus";
import CtaCheck from "@/components/blocks/cta-check";
import FeatureAgent from "@/components/blocks/feature-agent";
import FeatureBots from "@/components/blocks/feature-bots";
import FeatureIllustrations from "@/components/blocks/feature-illustrations";
import FeatureRack from "@/components/blocks/feature-rack";
import HeroCurl from "@/components/blocks/hero-curl";
import HeroDunes from "@/components/blocks/hero-dunes";
import HeroHorizon from "@/components/blocks/hero-horizon";
import HeroMonitor from "@/components/blocks/hero-monitor";
import HeroSky from "@/components/blocks/hero-sky";
import HeroSweep from "@/components/blocks/hero-sweep";
import IncidentFlow from "@/components/blocks/incident-flow";
import NotFound from "@/components/blocks/not-found";
import PricingMeter from "@/components/blocks/pricing-meter";
import TestimonialsDeck from "@/components/blocks/testimonials-deck";

export const blockPreviews: Record<string, ComponentType> = {
  "bento-focus": BentoFocus,
  "cta-check": CtaCheck,
  "feature-agent": FeatureAgent,
  "feature-bots": FeatureBots,
  "feature-illustrations": FeatureIllustrations,
  "feature-rack": FeatureRack,
  "hero-curl": HeroCurl,
  "hero-dunes": HeroDunes,
  "hero-horizon": HeroHorizon,
  "hero-monitor": HeroMonitor,
  "hero-sky": HeroSky,
  "hero-sweep": HeroSweep,
  "incident-flow": IncidentFlow,
  "not-found": NotFound,
  "pricing-meter": PricingMeter,
  "testimonials-deck": TestimonialsDeck,
};
