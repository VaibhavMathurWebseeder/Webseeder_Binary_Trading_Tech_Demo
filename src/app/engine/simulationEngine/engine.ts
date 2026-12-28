export type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
};

type Transition = {
  from: number;
  to: number;
  start: number;
  end: number;
};

type Audit = {
  time: number;
  action: string;
  detail: string;
};

const round = (n: number) => Math.round(n * 100) / 100;

export class SimulationEngine {
  readonly initial = 5000;
  readonly interval = 5000;

  private price = this.initial;
  private transition: Transition | null = null;
  private candles: Candle[] = [];
  private audit: Audit[] = [];
  private lastTime = 0;

  // Autonomous synthetic price movement
  private idleAnchor = this.initial;
  private idleStart = 0;
  private paused = false;

  constructor(now = Date.now()) {
    this.reset(now, false);
  }

  private record(
    action: string,
    detail: string,
    time: number
  ) {
    this.audit.unshift({ time, action, detail });
    this.audit = this.audit.slice(0, 40);
  }

  private tick(price: number, now: number) {
    now = Math.max(this.lastTime, now);

    this.lastTime = now;
    this.price = round(price);

    const time =
      Math.floor(now / this.interval) * this.interval;

    const last = this.candles.at(-1);

    if (last?.time === time) {
      last.high = Math.max(last.high, this.price);
      last.low = Math.min(last.low, this.price);
      last.close = this.price;
    } else {
      const open = last?.close ?? this.price;

      this.candles.push({
        time,
        open,
        high: Math.max(open, this.price),
        low: Math.min(open, this.price),
        close: this.price,
      });

      this.candles = this.candles.slice(-90);
    }
  }

  // Deterministic synthetic fluctuations around an anchor price
  private generateIdlePrice(now: number) {
    const elapsed = Math.max(
      0,
      (now - this.idleStart) / 1000
    );

    const movement =
      Math.sin(elapsed * 0.7) * 0.001 +
      Math.sin(elapsed * 2.1) * 0.0004;

    return Math.max(
      0.01,
      Math.min(
        1000000,
        this.idleAnchor * (1 + movement)
      )
    );
  }

  advance(now = Date.now()) {
    now = Math.max(this.lastTime, now);

    if (this.transition) {
      const t = this.transition;

      const progress = Math.min(
        1,
        Math.max(
          0,
          (now - t.start) / (t.end - t.start)
        )
      );

      this.tick(
        t.from + (t.to - t.from) * progress,
        now
      );

      if (progress === 1) {
        this.transition = null;

        this.idleAnchor = t.to;
        this.idleStart = now;

        this.record(
          "Completed",
          "Target reached: " + t.to.toFixed(2),
          now
        );
      }

      return;
    }

    if (this.paused) {
      this.tick(this.price, now);
      return;
    }

    // Continue generating synthetic price movements
    // even when the administrator is inactive.
    const nextPrice = this.generateIdlePrice(now);

    this.tick(nextPrice, now);
  }

  setTarget(
    target: unknown,
    mode: unknown,
    duration: unknown,
    now = Date.now()
  ) {
    if (
      typeof target !== "number" ||
      !Number.isFinite(target) ||
      target < 0.01 ||
      target > 1000000
    ) {
      throw new Error(
        "Target must be between 0.01 and 1,000,000."
      );
    }

    if (mode !== "instant" && mode !== "gradual") {
      throw new Error("Invalid transition mode.");
    }

    if (
      mode === "gradual" &&
      (
        typeof duration !== "number" ||
        !Number.isInteger(duration) ||
        duration < 1 ||
        duration > 300
      )
    ) {
      throw new Error(
        "Duration must be 1–300 whole seconds."
      );
    }

    now = Math.max(this.lastTime, now);

    this.advance(now);

    const to = round(target);

    if (this.transition) {
      this.record(
        "Replaced",
        "Previous transition superseded",
        now
      );
    }

    this.transition = null;
    this.paused = false;

    this.record(
      mode === "instant" ? "Instant" : "Gradual",
      this.price.toFixed(2) +
        " → " +
        to.toFixed(2) +
        (mode === "gradual"
          ? " / " + duration + "s"
          : ""),
      now
    );

    if (mode === "instant" || this.price === to) {
      this.tick(to, now);

      this.idleAnchor = to;
      this.idleStart = now;
    } else {
      this.transition = {
        from: this.price,
        to,
        start: now,
        end: now + (duration as number) * 1000,
      };
    }
  }

  cancel(now = Date.now()) {
    now = Math.max(this.lastTime, now);

    this.advance(now);

    this.transition = null;
    this.paused = true;

    this.record(
      "Stopped",
      "Price held at " + this.price.toFixed(2),
      now
    );
  }

  reset(now = Date.now(), log = true) {
    now = Math.max(this.lastTime, now);

    this.transition = null;

    this.price = this.initial;
    this.idleAnchor = this.initial;
    this.idleStart = now;
    this.paused = false;

    this.candles = [];

    const end =
      Math.floor(now / this.interval) * this.interval;

    let prior = 4935;

    // Synthetic warm-up history
    for (let i = 24; i >= 1; i--) {
      const close =
        i === 1
          ? this.initial
          : round(
              4935 +
              (24 - i) * 2.6 +
              Math.sin(i * 1.7) * 16
            );

      this.candles.push({
        time: end - i * this.interval,
        open: prior,
        close,
        high: round(
          Math.max(prior, close) + 5 + (i % 5)
        ),
        low: round(
          Math.min(prior, close) - 5 - (i % 4)
        ),
      });

      prior = close;
    }

    this.tick(this.initial, now);

    if (log) {
      this.record(
        "Reset",
        "Synthetic history and price reset to $5,000",
        now
      );
    }
  }

  snapshot(now = Date.now()) {
    now = Math.max(this.lastTime, now);

    const t = this.transition;

    return {
      source: "SIMULATION" as const,
      asset: "DEMO-XAU-USD",
      currency: "USD",
      price: this.price,
      interval: this.interval,
      timestamp: this.lastTime,

      transition: t
        ? {
            ...t,
            progress: Math.min(
              1,
              Math.max(
                0,
                (now - t.start) / (t.end - t.start)
              )
            ),
            remainingMs: Math.max(0, t.end - now),
          }
        : null,

      candles: this.candles.map((c) => ({ ...c })),
      audit: this.audit.map((a) => ({ ...a })),
    };
  }
}