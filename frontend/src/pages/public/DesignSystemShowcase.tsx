import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Layers,
  Lock,
  Mail,
  Package,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  AnimatedCounter,
  EASE_PREMIUM,
  LoadingScreen,
  MagneticButton,
  ParallaxLayer,
  RevealOnScroll,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from '@/components/animations';
import {
  BrandLogo,
  ConfirmDialog,
  EmptyState,
  OrderStatusBadge,
  PaymentStatusBadge,
  ProductArtwork,
  RoleBadge,
  SellerStatusBadge,
} from '@/components/common';
import {
  Badge,
  Button,
  Card,
  Drawer,
  Input,
  Modal,
  Pagination,
  ProductCardSkeleton,
  RatingStars,
  Select,
  Tabs,
  Textarea,
} from '@/components/ui';
import { APP_CONFIG } from '@/constants/config';
import { useUiStore } from '@/store/uiStore';
import { formatCurrency } from '@/utils/formatCurrency';

type ShowcaseTab = 'all' | 'components' | 'motion' | 'status';

const SWATCHES = [
  { name: 'Navy 950', hex: '#070D18', className: 'bg-navy-950 text-white' },
  { name: 'Navy 900', hex: '#0B1220', className: 'bg-navy-900 text-white' },
  { name: 'Navy 700', hex: '#1C2C4A', className: 'bg-navy-700 text-white' },
  { name: 'Accent 600', hex: '#B45A10', className: 'bg-accent-600 text-white' },
  { name: 'Accent 400', hex: '#DD8B42', className: 'bg-accent-400 text-navy-950' },
  { name: 'Canvas', hex: '#FAFBFC', className: 'bg-canvas text-navy-900 border border-border' },
  { name: 'Surface', hex: '#FFFFFF', className: 'bg-surface text-navy-900 border border-border' },
  { name: 'Border', hex: '#E3E8EF', className: 'bg-border text-navy-900' },
];

export function DesignSystemShowcase() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('all');
  const [rating, setRating] = useState(4);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [emailInput, setEmailInput] = useState('');
  const [showErrorDemo, setShowErrorDemo] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Preview Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/92 backdrop-blur-md">
        <div className="container-page flex h-18 items-center justify-between gap-4">
          <BrandLogo showTagline />
          <div className="hidden items-center gap-3 md:flex">
            <Badge tone="accent" dot>
              Phase 2 &middot; Design System
            </Badge>
            <span className="font-mono text-xs text-ink-muted">{APP_CONFIG.apiBaseUrl}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
            <Button
              size="sm"
              leftIcon={<Bell className="h-3.5 w-3.5" />}
              onClick={() =>
                pushToast({
                  variant: 'success',
                  title: 'Design system ready',
                  description: 'Phase 2 tokens, motion primitives, and UI controls are active.',
                })
              }
            >
              Test Toast
            </Button>
          </div>
        </div>
      </header>

      {/* Editorial Hero — Motion & Visual Direction */}
      <section className="relative overflow-hidden border-b border-navy-800/40 bg-navy-900 text-white">
        <div aria-hidden="true" className="editorial-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-accent-500/12 blur-3xl"
        />

        <div className="container-page relative z-10 grid items-center gap-12 py-20 lg:grid-cols-12 lg:py-26">
          <div className="space-y-6 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-navy-100"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent-300" />
              <span>Foundation &amp; Motion Language &middot; Phase 2</span>
            </motion.div>

            <TextReveal
              as="h1"
              delay={0.08}
              className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem]"
            >
              Crafted commerce built with precision motion.
            </TextReveal>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: EASE_PREMIUM }}
              className="max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg"
            >
              MarketHub combines deep navy typography, warm brass accents, strict INR formatting,
              and GPU-accelerated Framer Motion &amp; GSAP choreography — engineered for our real
              Spring Boot marketplace backend.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.38, ease: EASE_PREMIUM }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <MagneticButton>
                <Button
                  variant="accent"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setModalOpen(true)}
                >
                  Inspect Modal Primitive
                </Button>
              </MagneticButton>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setDrawerOpen(true)}
                className="border-white/25 bg-white/8 text-white hover:border-white/45 hover:bg-white/14"
              >
                Preview Slide Drawer
              </Button>
            </motion.div>

            <div className="grid grid-cols-3 gap-6 border-t border-white/12 pt-8">
              {[
                { label: 'UI Primitives', value: 13, suffix: '+' },
                { label: 'Motion Helpers', value: 10, suffix: '' },
                { label: 'Typed API Calls', value: 27, suffix: '' },
              ].map((stat) => (
                <div key={stat.label}>
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    className="font-display text-2xl font-extrabold text-white sm:text-3xl"
                  />
                  <p className="mt-1 text-xs font-medium text-navy-300">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Parallax Architectural Specimen Cards */}
          <div className="relative lg:col-span-5">
            <ParallaxLayer offset={-26}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="group overflow-hidden rounded-2xl border border-white/12 bg-white/6 p-3 backdrop-blur-xs">
                  <ProductArtwork
                    name="Electronics Audio Specimen"
                    categoryLabel="Electronics"
                    sku="DESIGN-01"
                    seed={1}
                  />
                  <div className="mt-3 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-white">Editorial Tile</span>
                    <span className="font-mono text-xs text-accent-300 tabular-nums">
                      {formatCurrency(2499)}
                    </span>
                  </div>
                </div>
                <div className="group overflow-hidden rounded-2xl border border-white/12 bg-white/6 p-3 sm:mt-8">
                  <ProductArtwork
                    name="Workspace Keyboard Specimen"
                    categoryLabel="Laptop"
                    sku="DESIGN-02"
                    seed={3}
                  />
                  <div className="mt-3 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-white">Light Variant</span>
                    <span className="font-mono text-xs text-accent-300 tabular-nums">
                      {formatCurrency(899)}
                    </span>
                  </div>
                </div>
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container-page space-y-16 py-16">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Design System Tokens</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Interactive preview of Phase 2 foundations — zero mock backend records are stored or
              displayed as real orders/products.
            </p>
          </div>
          <Tabs<ShowcaseTab>
            layoutGroupId="showcase-filter"
            value={activeTab}
            onChange={setActiveTab}
            items={[
              { id: 'all', label: 'All Sections' },
              { id: 'components', label: 'Controls' },
              { id: 'status', label: 'Badges & States' },
              { id: 'motion', label: 'Motion' },
            ]}
          />
        </div>

        {/* Palette & Typography */}
        {(activeTab === 'all' || activeTab === 'components') && (
          <RevealOnScroll>
            <section className="space-y-6">
              <div className="flex items-center gap-2.5">
                <Palette className="h-5 w-5 text-accent-600" />
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Color Palette &amp; Typography
                </h3>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SWATCHES.map((swatch) => (
                  <div
                    key={swatch.name}
                    className={`flex h-24 flex-col justify-between rounded-2xl p-4 shadow-xs ${swatch.className}`}
                  >
                    <span className="text-xs font-semibold">{swatch.name}</span>
                    <span className="font-mono text-xs opacity-80">{swatch.hex}</span>
                  </div>
                ))}
              </div>

              <Card className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold tracking-widest text-ink-muted uppercase">
                    Display &middot; Plus Jakarta Sans
                  </span>
                  <p className="font-display text-3xl font-extrabold tracking-tight text-navy-900">
                    Multi-Vendor Excellence
                  </p>
                  <p className="font-display text-xl font-semibold text-navy-700">
                    Curated storefronts, verified reviews.
                  </p>
                </div>
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold tracking-widest text-ink-muted uppercase">
                    Body &amp; Numerals &middot; Inter (Tabular)
                  </span>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    Clean geometric legibility across product listings, checkout steps, inventory
                    ledgers, and RFC 9457 error feedback.
                  </p>
                  <p className="pt-1 font-display text-2xl font-bold text-navy-900 tabular-nums">
                    {formatCurrency(12499.5)} &middot; {formatCurrency(899)}
                  </p>
                </div>
              </Card>
            </section>
          </RevealOnScroll>
        )}

        {/* Buttons, Inputs & Interactive Controls */}
        {(activeTab === 'all' || activeTab === 'components') && (
          <RevealOnScroll delay={0.05}>
            <section className="space-y-6">
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-accent-600" />
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Interactive Controls &amp; Forms
                </h3>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="space-y-5">
                  <h4 className="font-display text-base font-bold text-navy-900">Button Variants</h4>
                  <div className="flex flex-wrap gap-3">
                    <Button>Primary</Button>
                    <Button variant="accent">Accent</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                      Danger
                    </Button>
                    <Button isLoading>Saving</Button>
                  </div>

                  <div className="border-t border-border pt-5">
                    <h4 className="mb-3 font-display text-base font-bold text-navy-900">
                      Interactive Rating Stars
                    </h4>
                    <div className="flex items-center gap-4">
                      <RatingStars value={rating} interactive onChange={setRating} size="lg" />
                      <span className="text-sm font-semibold text-navy-900 tabular-nums">
                        {rating} / 5
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-border pt-5">
                    <h4 className="mb-2 font-display text-base font-bold text-navy-900">
                      Pagination Control
                    </h4>
                    <Pagination page={page} size={12} total={64} onPageChange={setPage} />
                  </div>
                </Card>

                <Card className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-base font-bold text-navy-900">
                      Form Primitives
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowErrorDemo((v) => !v)}
                    >
                      {showErrorDemo ? 'Clear Validation' : 'Trigger Error Shake'}
                    </Button>
                  </div>
                  <Input
                    label="Email Address"
                    placeholder="name@domain.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    leftIcon={<Mail className="h-4 w-4" />}
                    error={showErrorDemo ? 'Please enter a valid email address.' : undefined}
                    hint="Focus state uses animated navy ring feedback."
                  />
                  <Input
                    label="Password"
                    type="password"
                    defaultValue="SamplePass#123"
                    leftIcon={<Lock className="h-4 w-4" />}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Search Input"
                      placeholder="Search catalog..."
                      leftIcon={<Search className="h-4 w-4" />}
                    />
                    <Select
                      label="Sort Order"
                      defaultValue="newest"
                      options={[
                        { value: 'newest', label: 'Newest First' },
                        { value: 'price_asc', label: 'Price: Low to High' },
                        { value: 'price_desc', label: 'Price: High to Low' },
                      ]}
                    />
                  </div>
                  <Textarea
                    label="Shipping Address"
                    rows={2}
                    placeholder="Street, city, PIN code..."
                  />
                </Card>
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* Domain Badges & States */}
        {(activeTab === 'all' || activeTab === 'status') && (
          <RevealOnScroll delay={0.05}>
            <section className="space-y-6">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-accent-600" />
                <h3 className="font-display text-xl font-bold text-navy-900">
                  Domain Badges, Skeletons &amp; States
                </h3>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="space-y-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
                      Order Status Enum
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <OrderStatusBadge status="PLACED" />
                      <OrderStatusBadge status="DISPATCHED" />
                      <OrderStatusBadge status="DELIVERED" />
                      <OrderStatusBadge status="CANCELLED" />
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
                      Payment Status Enum
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <PaymentStatusBadge status="PENDING" />
                      <PaymentStatusBadge status="PAID" />
                      <PaymentStatusBadge status="FAILED" />
                      <PaymentStatusBadge status="REFUNDED" />
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
                      Seller Status &amp; Roles
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <SellerStatusBadge status="PENDING" />
                      <SellerStatusBadge status="APPROVED" />
                      <SellerStatusBadge status="SUSPENDED" />
                      <RoleBadge role="CUSTOMER" />
                      <RoleBadge role="SELLER" />
                      <RoleBadge role="ADMIN" />
                    </div>
                  </div>
                </Card>

                <EmptyState
                  icon={Package}
                  title="Reusable Empty State"
                  description="Displayed across cart, orders, search results, and seller tables when zero backend records match."
                  action={
                    <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
                      Preview Action
                    </Button>
                  }
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <ProductCardSkeleton />
                <Card className="flex items-center justify-center sm:col-span-1 lg:col-span-2">
                  <LoadingScreen label="Animated Branded Boot Loader" />
                </Card>
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* Motion Choreography Grid */}
        {(activeTab === 'all' || activeTab === 'motion') && (
          <section className="space-y-6">
            <div className="flex items-center gap-2.5">
              <Truck className="h-5 w-5 text-accent-600" />
              <h3 className="font-display text-xl font-bold text-navy-900">
                Staggered Motion &amp; Artwork Cards
              </h3>
            </div>

            <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { name: 'Audio Editorial', cat: 'Headphones', sku: 'TILE-01', seed: 10 },
                { name: 'Computing Editorial', cat: 'Laptop', sku: 'TILE-02', seed: 11 },
                { name: 'Living Editorial', cat: 'Home', sku: 'TILE-03', seed: 12 },
                { name: 'Timepiece Editorial', cat: 'Watch', sku: 'TILE-04', seed: 13 },
              ].map((tile) => (
                <StaggerItem key={tile.sku}>
                  <Card interactive padding="sm" className="group">
                    <ProductArtwork
                      name={tile.name}
                      categoryLabel={tile.cat}
                      sku={tile.sku}
                      seed={tile.seed}
                      className="rounded-xl"
                    />
                    <div className="mt-3.5 flex items-center justify-between px-1">
                      <span className="font-display text-sm font-bold text-navy-900">
                        {tile.name}
                      </span>
                      <Badge tone="neutral">{tile.cat}</Badge>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <BrandLogo size="sm" />
          <p>
            Phase 2 Design System Preview &middot; Ready for Phase 3 Public Marketplace upon approval
          </p>
        </div>
      </footer>

      {/* Interactive Overlays */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Spring-Animated Modal"
        description="Keyboard Escape, backdrop dismiss, scroll lock, and reduced-motion support enabled."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setModalOpen(false);
                pushToast({ variant: 'info', title: 'Modal action confirmed' });
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-secondary">
          This modal will power quick product actions, seller dispatch tracking forms, category
          creation, and order confirmation dialogs across Phases 3–7.
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Slide-Over Drawer"
        description="Smooth GPU-accelerated panel for mobile navigation, filter controls, and order details."
        footer={
          <Button className="w-full" onClick={() => setDrawerOpen(false)}>
            Close Drawer
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-ink-secondary">
            Configured with Framer Motion easing <code className="font-mono text-xs">[0.22, 1, 0.36, 1]</code>,
            locked body scroll, and accessible close controls.
          </p>
          <ProductCardSkeleton />
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          pushToast({
            variant: 'error',
            title: 'Destructive confirmation demo',
            description: 'No backend request was sent.',
          });
        }}
        title="Confirm Destructive Action"
        description="Used for category deletion, product deactivation, and order cancellations."
        confirmLabel="Confirm Action"
        destructive
      />
    </div>
  );
}
