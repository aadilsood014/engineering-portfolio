export default function Project1() {
  return (
    <main id="top" className="min-h-screen">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8 md:px-10">
        <div className="flex items-center">
          <span className="mono-label text-xs font-medium text-muted sm:text-sm">
            PROJECT
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white"
          >
            Home
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-6 sm:px-10 md:px-10">
        <p className="animate-in mono-label text-xs text-[var(--accent-secondary)]">
          / PROJECT
        </p>

        <h1 className="animate-in delay-1 gradient-text mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Closed-Loop Servo Motor Speed Controller
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
          <img
            src="/servo-control.jpeg"
            alt="Full servo motor speed controller on breadboards"
            className="glow-border h-[250px] w-full min-w-0 flex-1 object-contain sm:h-[350px] lg:h-[500px]"
          />

          <video
            src="/servoDemo.mov"
            autoPlay
            muted
            loop
            playsInline
            className="glow-border h-[250px] w-full min-w-0 flex-1 object-contain sm:h-[350px] lg:h-[500px]"
          />
        </div>

        {/* Purpose */}
        <p className="mt-6 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Purpose</span>
          : To design and build a closed-loop speed controller for a DC servo
          motor using only digital logic ICs, a few op-amps, and discrete
          components. The system measures the motor&apos;s speed with an optical
          encoder, converts that measurement into a voltage, compares it to a
          target set by a potentiometer, and uses the difference to adjust the
          power sent to the motor.
        </p>

        {/* Understanding the Task */}
        <p
          className="mt-14 text-base leading-7 text-muted sm:text-xl"
          id="understanding"
        >
          <span className="text-[var(--accent-secondary)] underline">Understanding the Task</span>
          : The speed measurement starts with an optical encoder on the motor
          shaft. Each time a slot passes the phototransistor, it produces a
          pulse, so the pulse rate is proportional to motor speed. A custom
          Schmitt trigger built from a comparator cleans these pulses into a
          proper digital clock. A ÷256 counter, made from two cascaded ÷16
          counters, counts the pulses. A timing circuit built from
          Schmitt-trigger inverters generates two signals from a single
          square-wave input: a LATCH signal (a delayed copy of the input made
          with an RC network) and a short RESET pulse (made with a second RC
          network with a much smaller time constant). Every cycle, the LATCH
          signal stores the current count, and the RESET pulse then clears the
          counter so the next count can begin. The stored count is proportional
          to motor speed.
        </p>

        <div className="mt-14 flex flex-col gap-8 md:flex-row md:items-center">
          <div className="text-base leading-7 text-muted sm:text-xl">
            Rather than wiring everything at once, I decided to build and test
            each block on its own before connecting it to the next:
            <ol className="mt-6 space-y-4 text-base leading-7 text-muted sm:text-xl">
              <li className="flex gap-2">
                <span className="shrink-0 text-[var(--accent)]">1.</span>
                <span>LATCH and RESET pulse generator (74HC14N).</span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-[var(--accent)]">2.</span>
                <span>÷256 counter, D-latch, and R-2R DAC with buffer.</span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-[var(--accent)]">3.</span>
                <span>PI error signal amplifier.</span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-[var(--accent)]">4.</span>
                <span>Motor sensor and custom Schmitt trigger.</span>
              </li>
              <li className="flex gap-2">
                <span className="shrink-0 text-[var(--accent)]">5.</span>
                <span>BJT motor driver.</span>
              </li>
            </ol>
          </div>

          <img
            src="/fullCircuit.jpeg"
            alt="Full circuit schematic"
            className="glow-border mx-auto w-full max-w-[550px] object-contain md:mx-0"
          />
        </div>

        {/* Tools & Constraints */}
        <div className="mt-14 flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1">
            <p className="text-base leading-7 text-muted sm:text-xl">
              <span className="text-[var(--accent-secondary)] underline">Tools & Constraints</span>
              : I used a 74HC14N Schmitt-trigger inverter, SN74HC393N dual
              counter, an octal D-latch, an R-2R resistor ladder DAC, UA741
              op-amps, an LM311 comparator, an MJF122 BJT, a flyback diode,
              resistors, capacitors, a potentiometer, and solderless
              breadboards. Measurements and debugging were done with a Digilent
              Analog Discovery 3 (oscilloscope, wavegen, logic analyzer, and
              supplies) through WaveForms. The AD3 only has 16 digital I/O
              pins, which constrained how many bits I could monitor at once.
            </p>
          </div>
        </div>

        {/* LATCH and RESET */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">LATCH and RESET Generator</span>
          : I started by characterizing the 74HC14N on a 5 V supply. Driving it
          with a 0 to 5 V triangle wave, I measured a low-to-high threshold of
          1.60 ± 0.0005 V and a high-to-low threshold of 3.00 ± 0.0005 V. This
          hysteresis is what lets the chip turn a slow or noisy input into a
          clean digital signal.
        </p>

        <img
          src="/hysteresis.png"
          alt="Hysteresis of the 74HC14N"
          className="glow-border mx-auto mt-8 w-full max-w-[500px] object-contain"
        />

        <p className="mt-8 text-base leading-7 text-muted sm:text-xl">
          For the LATCH signal, I added an RC delay (R = 10.84 kΩ, C = 990 pF,
          τ = 10.73 µs) between two inverters. I measured real delays of 12.19
          µs on rising edges and 9.84 µs on falling edges. They differ because
          the capacitor has to charge or discharge to a different threshold
          depending on the edge. For the RESET pulse, a second RC network
          (11 kΩ and 47 pF, τ = 0.517 µs) with an inverter on its output
          creates a very short pulse right after each rising edge, which is
          just enough to clear the counter after the latch has stored its value.
        </p>

        <img
          src="/resetTrace.png"
          alt="RESET pulse trace"
          className="glow-border mx-auto mt-6 w-full max-w-[1000px] object-contain"
        />

        {/* Counter, Latch, DAC */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Counter, Latch, and DAC</span>
          : Connecting the most significant output of one ÷16 counter to the
          clock of a second makes a ÷256 counter. When I first read it on the
          logic analyzer, it appeared to count by twos up to 510. I had set up
          my data bus with bit weights starting at 2<sup>1</sup> instead of
          2<sup>0</sup>. After fixing the bus, it counted 0 to 255 and reset as
          expected.
        </p>

        <img
          src="/256counter.png"
          alt="0 to 255 counter on the logic analyzer"
          className="glow-border mx-auto mt-6 w-full max-w-[1000px] object-contain"
        />

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1 space-y-6">
            <p className="text-base leading-7 text-muted sm:text-xl">
              Next I added the latch. My first attempt crammed the ICs
              together with no wiring diagram, and the result was a tangle of
              crossing wires where the latch only stored zero. Instead of
              debugging the mess, I rebuilt it from a proper diagram, and it
              worked immediately.
            </p>

            <p className="text-base leading-7 text-muted sm:text-xl">
              To test it, I clocked the counter at 5 Hz and the latch at 1 Hz,
              and the latch captured every fifth count, matching the 5:1
              frequency ratio.
            </p>
          </div>

          <img
            src="/latchLogic.png"
            alt="Counter and latch buses on the logic analyzer"
            className="glow-border mx-auto w-full max-w-[550px] object-cover md:mx-0"
          />
        </div>

        <p className="mt-8 text-base leading-7 text-muted sm:text-xl">
          Finally, the latch outputs feed an R-2R DAC, followed by an op-amp
          buffer so the ladder isn&apos;t loaded down. Initially the DAC trace
          had strong ripple that I couldn&apos;t explain, even after rechecking
          the wiring and confirming the latch with the logic analyzer. With a
          TA&apos;s help, I measured the ground itself and found the ripple
          there: a GND rail above the latch was floating. Once it was properly
          grounded, the ripple disappeared and I got a clean staircase.
        </p>

        <img
          src="/dacTrace.png"
          alt="DAC staircase output"
          className="glow-border mx-auto mt-6 w-full max-w-[1000px] object-contain"
        />

        {/* Error amplifier */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Error Signal Amplifier</span>
          : The amplifier is a UA741 with an input resistor R6 = 1 MΩ and a
          feedback network of R7 = 680 kΩ in series with C1 = 1 µF. Using ideal
          op-amp assumptions, I derived:
          <br />
          <br />
          <span className="font-serif italic text-[var(--accent-secondary)]">
            Vout(t) = Vset − 0.68(Vin(t) − Vset) − ∫(Vin(τ) − Vset) dτ
          </span>
          <br />
          <br />
          This is PI control: the output is proportional to the difference
          between the measured speed voltage and the setpoint, plus the integral
          of that difference. The negative sign gives negative feedback, so if
          the motor spins too fast the output drops and the motor slows.
        </p>

        <p className="mt-8 text-base leading-7 text-muted sm:text-xl">
          I tested it with a square wave first. At first the output saturated
          even with a 200 mV input, until I realized I had fed the signal
          directly into IN− and skipped the 1 MΩ resistor. After fixing that,
          the output matched my predicted linear ramps.
        </p>

        <img
          src="/errorSignal.png"
          alt="Error amplifier response to a square wave"
          className="glow-border mx-auto mt-6 w-full max-w-[1000px] object-contain"
        />

        {/* Sensor + Schmitt trigger */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Motor Sensor and Custom Schmitt Trigger</span>
          : The phototransistor gives a pulse each time an encoder hole lines
          up with it, but the raw signal isn&apos;t cleanly digital. I used an
          LM311 comparator with resistor-set thresholds to build a custom
          Schmitt trigger.
          <br />
          <br />
          This was the strangest bug of the project. The output stayed low no
          matter how I spun the encoder, unless I touched the 100 kΩ resistor
          with my finger. I checked the sensor side first: IN− sat near ground
          with the slot open and rose to about 4.5 V with it blocked, so the
          phototransistor was fine. The real cause was the LM311&apos;s input
          voltage range, which is about 0.5 V up to VCC+ − 1.5 V (roughly 3.5 V
          on a 5 V supply). Both my signal and my thresholds (about 3.5 V and
          3.84 V) were outside it, so the comparator wasn&apos;t switching
          reliably.
          <br />
          <br />
          I fixed this by adding a 100 kΩ resistor from IN− to ground (making a
          divider that limits IN− to about 2.5 V) and reducing R25 from 30 kΩ to
          about 5 kΩ, which moved the thresholds to roughly 1.6 V and 1.8 V.
        </p>

        {/* BJT */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Motor and BJT Driver</span>
          : The amplifier&apos;s output drives the base of an MJF122 through a
          22 kΩ resistor. The motor sits between +5 V and the collector, and the
          emitter returns to −5 V through a 10 Ω resistor, so a higher amplifier
          output means more motor current and a faster spin. A 1N4148 flyback
          diode across the motor protects the transistor from the voltage spike
          when current drops.
        </p>

        {/* Result */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Final Result</span>
          : With everything connected, turning the potentiometer changed the
          motor speed, and I could watch the corresponding count on the latch
          with the logic analyzer. In one reading the latch held 29, meaning 29
          encoder pulses in a 200 ms window. That is 145 pulses per second, or
          8700 pulses per minute, and with ten holes in the encoder, about 870
          RPM.
        </p>

        <img
          src="/motorSpeed.png"
          alt="Latch value on the logic analyzer"
          className="glow-border mx-auto mt-6 w-full max-w-[1000px] object-contain"
        />

        {/* Conclusion & Reflection */}
        <p className="mt-14 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Conclusion & Reflection</span>
          : I built a working speed-controlled motor system out of individual
          blocks, testing each one before connecting it to the next. Most of
          what I learned came from debugging:
        </p>

        <ul className="mt-6 space-y-4 text-base leading-7 text-muted sm:text-xl">
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">•</span>
            <span>
              <span className="text-[var(--accent-secondary)]">Floating references:</span>{" "}
              an unconnected scope ground lead and a floating GND rail both
              produced misleading measurements. A measurement is only as good as
              its ground reference.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">•</span>
            <span>
              <span className="text-[var(--accent-secondary)]">Data bus weighting:</span>{" "}
              wrong bit weights made a 0 to 255 counter look like it counted by
              twos.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">•</span>
            <span>
              <span className="text-[var(--accent-secondary)]">Input resistor:</span>{" "}
              bypassing the 1 MΩ input resistor saturated the amplifier even
              with a tiny input.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">•</span>
            <span>
              <span className="text-[var(--accent-secondary)]">Datasheet limits:</span>{" "}
              the comparator&apos;s input range was violated by my original
              design, and reading the datasheet is what solved it.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">•</span>
            <span>
              <span className="text-[var(--accent-secondary)]">Wiring organization:</span>{" "}
              a circuit built without a diagram failed, and rebuilding from one
              worked. I now plan the wiring before building.
            </span>
          </li>
        </ul>

        {/* Return to Top */}
        <div className="mt-16 flex justify-center pb-12">
          <a
            href="#top"
            className="project-button rounded-lg border border-[var(--accent)]/50 px-6 py-3 font-medium text-[var(--accent)] hover:text-white"
          >
            Return to Top ↑
          </a>
        </div>
      </div>
    </main>
  );
}