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
  private paused = false;

  // Temporary price restoration
  private pendingRestore: number | null = null;

  constructor(now = Date.now()) {
    this.reset(now, false);
  }

  private record(
    action: string,
    detail: string,
    time: number
  ) {
    this.audit.unshift({
      time,
      action,
      detail,
    });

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

  // Autonomous synthetic price fluctuations
  private generateIdlePrice(now: number) {
    const elapsed = Math.max(
      0,
      Math.min(2, (now - this.lastTime) / 1000)
    );

    if (elapsed === 0) {
      return this.price;
    }

    const volatility = this.idleAnchor * 0.00018;

    const movement =
      (Math.random() - 0.5) *
      2 *
      volatility *
      Math.sqrt(elapsed / 0.5);

    const meanReversion =
      (this.idleAnchor - this.price) *
      0.06 *
      elapsed;

    const nextPrice =
      this.price + movement + meanReversion;

    return Math.max(
      0.01,
      Math.min(1000000, nextPrice)
    );
  }

  advance(now = Date.now()) {
    now = Math.max(this.lastTime, now);

    // Restore the original price after a gradual transition
    if (this.pendingRestore !== null) {
      const originalPrice = this.pendingRestore;

      this.pendingRestore = null;
      this.idleAnchor = originalPrice;

      this.tick(originalPrice, now);

      this.record(
        "Restored",
        "Original synthetic price restored to " +
          originalPrice.toFixed(2),
        now
      );

      return;
    }

    // Process an active admin-controlled transition
    if (this.transition) {
      const t = this.transition;

      const progress = Math.min(
        1,
        Math.max(
          0,
          (now - t.start) / (t.end - t.start)
        )
      );

      const nextPrice =
        t.from + (t.to - t.from) * progress;

      this.tick(nextPrice, now);

      // Transition completed
      if (progress === 1) {
        this.transition = null;

        // Restore the original price on the next tick
        this.pendingRestore = t.from;

        this.record(
          "Completed",
          "Temporary target reached: " +
            t.to.toFixed(2),
          now
        );
      }

      return;
    }

    // Hold the current price if simulation is paused
    if (this.paused) {
      this.tick(this.price, now);
      return;
    }

    // Generate autonomous price movements
    const nextPrice = this.generateIdlePrice(now);

    this.tick(nextPrice, now);
  }

  setTarget(
    target: unknown,
    mode: unknown,
    duration: unknown,
    now = Date.now()
  ) {
    // Validate target price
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

    // Validate transition mode
    if (mode !== "instant" && mode !== "gradual") {
      throw new Error("Invalid transition mode.");
    }

    // Validate gradual transition duration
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

    // Clear any restoration superseded by the new command
    this.pendingRestore = null;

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

    // Instant price changes establish a new persistent anchor
    if (mode === "instant" || this.price === to) {
      this.tick(to, now);
      this.idleAnchor = to;

      return;
    }

    // Gradual price changes are temporary
    this.transition = {
      from: this.price,
      to,
      start: now,
      end: now + (duration as number) * 1000,
    };
  }

  cancel(now = Date.now()) {
    now = Math.max(this.lastTime, now);

    // Do not restore an already completed temporary movement
    this.pendingRestore = null;

    this.advance(now);

    this.transition = null;
    this.pendingRestore = null;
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
    this.pendingRestore = null;

    this.price = this.initial;
    this.idleAnchor = this.initial;
    this.paused = false;

    this.candles = [];

    const end =
      Math.floor(now / this.interval) * this.interval;

    let prior = 4935;

    // Generate synthetic warm-up candles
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

            remainingMs: Math.max(
              0,
              t.end - now
            ),
          }
        : null,

      candles: this.candles.map((c) => ({
        ...c,
      })),

      audit: this.audit.map((a) => ({
        ...a,
      })),
    };
  }
}