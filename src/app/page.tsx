import Link from "next/link";

const features = [
  {
    icon: "⌨",
    title: "Coding Assessments",
    description:
      "Evaluate your programming skills with practical coding challenges and technical assessments.",
  },
  {
    icon: "◈",
    title: "Smart Evaluation",
    description:
      "Get meaningful results and performance insights to understand your strengths and weaknesses.",
  },
  {
    icon: "♧",
    title: "Career Opportunities",
    description:
      "Connect your technical skills with companies looking for talented developers.",
  },
  {
    icon: "◷",
    title: "Timed Challenges",
    description:
      "Experience real-world assessment environments with structured time limits.",
  },
];

const steps = [
  ["01", "Create an Account", "Register as a candidate and set up your profile."],
  ["02", "Choose an Assessment", "Explore available assessments and select your challenge."],
  ["03", "Show Your Skills", "Complete the assessment and submit your answers."],
  ["04", "Get Your Results", "Review your score and track your progress."],
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080d19] text-white">
      <header className="relative z-10 border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-extrabold">
              DA
            </span>
            <span className="text-lg font-bold tracking-tight">
              Developer<span className="text-blue-400">Assess</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm text-slate-300 md:flex">
            <Link href="#features" className="transition hover:text-white">Features</Link>
            <Link href="#how-it-works" className="transition hover:text-white">How It Works</Link>
            <Link href="#about" className="transition hover:text-white">About</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:text-white sm:block">
              Log in
            </Link>
            <Link href="/register" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition hover:bg-blue-500">
              Get Started <span aria-hidden="true">→</span>
            </Link>
          </div>
        </nav>
      </header>

      <section className="hero-glow relative">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:px-10 lg:py-32">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-300">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              YOUR SKILLS. YOUR FUTURE.
            </div>

            <h1 className="max-w-2xl text-5xl leading-[1.12] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Prove Your Skills.
              <span className="mt-2 block text-blue-400">
                Unlock Your Potential.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Take your developer journey to the next level. Practice coding,
              complete technical assessments, and showcase your skills to
              potential employers.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/register" className="rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold shadow-xl shadow-blue-600/25 transition hover:-translate-y-1 hover:bg-blue-500">
                Start Your Journey <span className="ml-2">→</span>
              </Link>
              <Link href="#how-it-works" className="rounded-xl border border-white/15 bg-white/5 px-7 py-4 text-sm font-bold transition hover:bg-white/10">
                Explore Platform
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/10 pt-7">
              <div>
                <p className="text-2xl font-bold">Skill-based</p>
                <p className="mt-1 text-xs text-slate-500">Assessment experience</p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="text-2xl font-bold">Real-time</p>
                <p className="mt-1 text-xs text-slate-500">Performance tracking</p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="text-2xl font-bold">Career-ready</p>
                <p className="mt-1 text-xs text-slate-500">Developer growth</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-8 rounded-full bg-blue-600/20 blur-3xl" />
            <div className="relative rounded-3xl border border-white/10 bg-[#111a2d] p-5 shadow-2xl shadow-blue-950/50 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-medium text-slate-400">ASSESSMENT OVERVIEW</p>
                  <h3 className="mt-2 text-lg font-bold">Your Learning Space</h3>
                </div>
                <span className="rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-400">
                  ● Ready to learn
                </span>
              </div>

              <div className="mt-6 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-300">Featured Challenge</p>
                    <h3 className="mt-2 text-xl font-bold">JavaScript Developer</h3>
                    <p className="mt-2 text-sm text-slate-400">Technical Assessment</p>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-3xl text-blue-300">
                    {"</>"}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["JavaScript", "Problem Solving", "Backend"].map((tag) => (
                    <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                  <span className="text-slate-400">Test your abilities</span>
                  <span className="font-semibold text-blue-300">Explore →</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <span className="text-2xl text-blue-400">⌘</span>
                  <p className="mt-4 font-bold">Coding Skills</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Practical technical challenges</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <span className="text-2xl text-purple-400">◈</span>
                  <p className="mt-4 font-bold">Performance</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Track your progress</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-emerald-400/5 p-4">
                <span className="text-xl text-emerald-400">✓</span>
                <p className="text-xs leading-5 text-slate-300">
                  Build confidence through structured developer assessments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-white/5 bg-[#0b1221] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-blue-400">WHY DEVELOPER ASSESS</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything You Need to <span className="text-blue-400">Grow</span>
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              A focused platform designed to help developers demonstrate their
              abilities and take the next step in their careers.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition hover:-translate-y-1 hover:border-blue-400/40 hover:bg-blue-500/[0.05]">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl text-blue-400">
                  {feature.icon}
                </div>
                <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-blue-400">GET STARTED</p>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">Your Journey Starts Here</h2>
            <p className="mt-5 text-slate-400">Four simple steps to showcase your developer skills.</p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([number, title, description]) => (
              <div key={number} className="relative border-l border-blue-400/30 pl-6">
                <span className="text-sm font-extrabold tracking-widest text-blue-400">{number}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 via-[#111a2d] to-purple-600/10 px-7 py-16 text-center sm:px-14">
          <p className="text-xs font-bold tracking-[0.25em] text-blue-300">READY TO LEVEL UP?</p>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold sm:text-5xl">
            Your Next Opportunity Starts With Your Skills.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Take the first step toward becoming a stronger, more confident developer.
          </p>
          <Link href="/register" className="mt-9 inline-flex rounded-xl bg-blue-600 px-8 py-4 text-sm font-bold transition hover:bg-blue-500">
            Create Your Account <span className="ml-2">→</span>
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <Link href="/" className="text-lg font-bold">
            Developer<span className="text-blue-400">Assess</span>
          </Link>
          <p className="text-xs text-slate-500">
            © {2026} Developer Assessment Platform. All rights reserved.
          </p>
          <div className="flex gap-5 text-xs text-slate-400">
            <Link href="/login" className="hover:text-white">Login</Link>
            <Link href="/register" className="hover:text-white">Register</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
