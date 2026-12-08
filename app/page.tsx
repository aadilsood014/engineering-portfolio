import Link from "next/link";

export default function Home() {
  return (
    <main>

      {/* Navbar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-8 py-6 sm:px-10 md:px-10">
        <h2 className="mono-label text-base font-semibold sm:text-lg">
          AADIL SOOD
        </h2>

        <div className="flex flex-wrap justify-end gap-2 sm:gap-3">
          <a
            href="/About"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-3"
          >
            About
          </a>

          <a
            href="#projects"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-5"
          >
            Projects
          </a>

          <a
            href="#contact"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-5"
          >
            Contact
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="border-t border-white/10 pt-16 mx-auto max-w-6xl px-8 sm:px-10 md:px-10 lg:pb-12 lg:pt-12">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">

          {/* Left side */}
          <div>
            <p className="animate-in mono-label mb-5 text-xs font-medium text-muted sm:text-sm">
              ENGINEERING PHYSICS @ UBC
            </p>

            <h1 className="animate-in delay-1 gradient-text text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
              Hi, I'm Aadil!
            </h1>

            <p className="animate-in delay-2 mt-6 max-w-2xl text-lg leading-relaxed text-zinc-200 sm:mt-7 sm:text-2xl">
              I'm passionate about learning, and excited to pursue the{" "}
              <span className="text-[var(--accent-secondary)]">
                intersection of physics and engineering.
              </span>
            </p>

            <p className="animate-in delay-3 mt-5 text-base leading-7 text-muted sm:text-lg">
              My experience spans embedded systems, electronics, precision
              instrumentation, and data processing. I am particularly interested in machine learning and its
              applications to hardware and sensing systems, and I enjoy
              applying physics and engineering principles to build practical,
              data-driven systems. I am eager to deepen my experience in
              electrical engineering and ML.
            </p>

            <div className="animate-in delay-4 mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#projects"
                className="project-button rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white sm:px-8 sm:text-base"
              >
                View My Projects →
              </a>

              <a
                href="#contact"
                className="project-card rounded-lg px-5 py-3 text-sm font-medium text-zinc-300 transition hover:text-[var(--accent-secondary)] sm:px-8 sm:text-base"
              >
                Get in Touch
              </a>
            </div>

            <div className="animate-in delay-4 mono-label mt-8 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted sm:mt-10 sm:gap-x-5">
              <span>Machine Learning</span>
              <span className="text-[var(--accent)]">•</span>
              <span>Embedded Systems</span>
              <span className="text-[var(--accent)]">•</span>
              <span>Circuit Design</span>
              <span className="text-[var(--accent)]">•</span>
              <span>Digital Logic</span>
              <span className="text-[var(--accent)]">•</span>
              <span>Data Processing</span>
            </div>
          </div>

          {/* Right side */}
          <div className="relative mt-4 flex justify-center lg:mt-0 lg:justify-end">
            <div className="absolute -bottom-4 -right-3 h-full w-full max-w-[350px] rounded-2xl border border-[var(--accent-secondary)]/60 sm:-right-4" />

            <img
              src="/pfp.jpeg"
              alt="Aadil"
              className="glow-border relative w-full max-w-[300px] rounded-2xl object-cover sm:max-w-[350px]"
            />
          </div>
        </div>
      </section>

      {/* Projects */}
      <section
        id="projects"
        className="mx-auto max-w-6xl px-8 sm:px-10 md:px-10"
      >

      <p className="mono-label mt-10 text-xs text-[var(--accent-secondary)] sm:mt-12">
        / PROJECTS
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">

        {/* Computer Vision */}
        <Link
          href="/projects/hand-gesture"
          className="project-card block rounded-xl p-6 sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-[220px] w-full max-w-[300px] items-center justify-center">
            <img
              src="/hand-gesture.png"
              alt="Computer Vision Hand Gesture Recognition"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="gradient-text text-2xl font-semibold">
            Computer Vision Hand Gesture Recognition
          </h3>

          <p className="mt-4 leading-relaxed text-muted">
            Developed a Python-based hand gesture recognition system using
            OpenCV and MediaPipe to track hand landmarks through a live camera
            feed. Extracted 3D hand landmark coordinates to build a custom
            gesture dataset, then trained a machine learning classifier to
            recognize hand gestures in real time.
          </p>

          <p className="mono-label mt-4 text-xs leading-relaxed text-[var(--accent-secondary)]">
            Python · OpenCV · MediaPipe · Machine Learning · Computer Vision · PyTorch
          </p>
        </Link>

        {/* Servo Motor Speed Controller */}
        <Link
          href="/projects/servo-control"
          className="project-card block rounded-xl p-6 sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-[220px] w-full max-w-[300px] items-center justify-center">
            <img
              src="/servo-control.jpeg"
              alt="Servo Motor Speed Controller"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="gradient-text text-2xl font-semibold">
            Servo Motor Speed Controller
          </h3>

          <p className="mt-4 leading-relaxed text-muted">
            Designed and implemented a closed-loop DC motor speed control system
            using a phototransistor-based RPM sensor and discrete digital logic.
            Developed signal processing and feedback circuitry to measure motor
            speed, compare it against a reference setpoint, and adjust motor
            operation to maintain the desired RPM.
          </p>

          <p className="mono-label mt-4 text-xs leading-relaxed text-[var(--accent-secondary)]">
            Electronics · Digital Logic · Feedback Control · Phototransistors · Circuit Design
          </p>
        </Link>

        {/* Temperature Monitor PCB */}
        <Link
          href="/projects/pcb1"
          className="project-card block rounded-xl p-6 sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-[220px] w-full max-w-[300px] items-center justify-center">
            <img
              src="/pcb1.png"
              alt="PCB temp"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="gradient-text text-2xl font-semibold">
            STM32-Based Dual Temperature Monitor
          </h3>

          <p className="mt-4 leading-relaxed text-muted">
            Designed a custom PCB in Altium featuring an STM32 microcontroller
            for temperature monitoring within the Sabatier reactor system.
            Integrated two MAX6675 thermocouple interface ICs over SPI,
            alongside voltage regulation, USB-C power, and SWD programming access.
            Developed PCB layout and performed design rule checks to evaluate
            electrical connectivity, component placement, and manufacturability.
          </p>

          <p className="mono-label mt-4 text-xs leading-relaxed text-[var(--accent-secondary)]">
            PCB Design · Altium · STM32 · Decoupling · SPI Communication
          </p>
        </Link>

        {/* Laser Scan Micrometer */}
        <Link
          href="/projects/lsm"
          className="project-card block rounded-xl p-6 sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-[220px] w-full max-w-[300px] items-center justify-center">
            <img
              src="/lsm.jpeg"
              alt="LSM"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="gradient-text text-2xl font-semibold">
            Laser Scan Micrometer Automation
          </h3>

          <p className="mt-4 leading-relaxed text-muted">
            Automated a LSM measurement workflow to streamline precision
            measurement and data collection. Developed a Python script to
            communicate with the instrument over serial communication, capture
            measurement readings, and automatically export results to an Excel
            template, simplifying the workflow for future technicians.
          </p>

          <p className="mono-label mt-4 text-xs leading-relaxed text-[var(--accent-secondary)]">
            Python · Serial Communication · Excel Automation · Precision Metrology
          </p>
        </Link>

        {/* VEX Robotics */}
        <Link
          href="/projects/project-2"
          className="project-card block rounded-xl p-6 sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-[220px] w-full max-w-[300px] items-center justify-center">
            <img
              src="/vexbot.JPG"
              alt="vexbot"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="gradient-text text-2xl font-semibold">
            VEX Robotics - Spin Up
          </h3>

          <p className="mt-4 leading-relaxed text-muted">
            Designed and built VEX robots for the Spin Up competition,
            developing drivetrain and catapult systems through CAD modeling
            and iterative prototyping. Used Fusion 360 to refine mechanical
            assemblies and improve robot performance, reliability, and efficiency.
          </p>

          <p className="mono-label mt-4 text-xs leading-relaxed text-[var(--accent-secondary)]">
            Fusion 360 · CAD · Mechanical Design · Subsystem Design · Iterative Design
          </p>
        </Link>

      </div>
      </section>


      {/* Contact */}
      <section
        id="contact"
        className="mx-auto max-w-6xl px-8 py-20 sm:px-10 sm:py-24 md:px-10"
      >
          <div className="border-t border-white/10 pt-16">
            <p className="mono-label mb-3 text-sm font-medium text-[var(--accent-secondary)]">
              / CONTACT
            </p>

            <h2 className="gradient-text text-3xl font-semibold tracking-tight sm:text-4xl">
              Let's build something.
            </h2>
          </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-3">
          <a
            href="https://www.linkedin.com/in/aadilsood14"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-3"
          >
            LinkedIn
          </a>

          <a
            href="mailto:aadilsood014@gmail.com"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-5"
          >
            Email
          </a>

          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white sm:px-5"
          >
            Resume
          </a>
        </div>

      </section>

    </main>
  );
}