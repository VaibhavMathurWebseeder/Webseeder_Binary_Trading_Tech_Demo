import { test } from "node:test";
import assert from "node:assert/strict";

import { validateMarketData } from "../src/app/engine/engineTwo/marketDataValidator";
import { normalizeMarketData } from "../src/app/engine/engineTwo/marketDataNormalizer";
import { checkMarketDataQuality } from "../src/app/engine/engineTwo/marketDataQualityProcessor";
import { processMarketDataState } from "../src/app/engine/engineTwo/marketDataStateProcessor";
import { prepareCandleData } from "../src/app/engine/engineTwo/candleDataPreparator";

const rawData = {
  symbol: "XAU",
  currency: "USD",
  price: 3636.98999,
  updatedAt: new Date().toISOString(),
};

const normalizedData = normalizeMarketData(rawData);

// 1. Valid market data
test("Accept valid market data", () => {
  assert.equal(validateMarketData(rawData), true);
});

// 2. Negative price
test("Reject negative price", () => {
  assert.equal(
    validateMarketData({ ...rawData, price: -100 }),
    false
  );
});

// 3. Zero price
test("Reject zero price", () => {
  assert.equal(
    validateMarketData({ ...rawData, price: 0 }),
    false
  );
});

// 4. Invalid asset
test("Reject invalid asset", () => {
  assert.equal(
    validateMarketData({ ...rawData, symbol: "BTC" }),
    false
  );
});

// 5. Stale market data
test("Reject stale market data", () => {
  const result = checkMarketDataQuality({
    ...normalizedData,
    timestamp: Date.now() - 120000,
  });

  assert.equal(result.isValid, false);
  assert.equal(result.reason, "STALE_DATA");
});

// 6. Future timestamp
test("Reject future timestamp", () => {
  const result = checkMarketDataQuality({
    ...normalizedData,
    timestamp: Date.now() + 10000,
  });

  assert.equal(result.isValid, false);
  assert.equal(result.reason, "FUTURE_TIMESTAMP");
});

// 7. Stateful market data processing
test("Validate market tick ordering and uniqueness", () => {
  const tick = {
    ...normalizedData,
    timestamp: Date.now(),
  };

  assert.equal(
    processMarketDataState(tick).accepted,
    true
  );

  assert.equal(
    processMarketDataState(tick).reason,
    "DUPLICATE_DATA"
  );

  assert.equal(
    processMarketDataState({
      ...tick,
      timestamp: tick.timestamp - 1000,
    }).reason,
    "OUT_OF_ORDER_DATA"
  );

  assert.equal(
    processMarketDataState({
      ...tick,
      price: tick.price + 100,
    }).reason,
    "TIMESTAMP_CONFLICT"
  );
});

// 8. Normalization integrity
test("Normalization preserves provider price and time", () => {
  assert.equal(normalizedData.price, rawData.price);

  assert.equal(
    normalizedData.timestamp,
    Date.parse(rawData.updatedAt)
  );
});

// 9. Candle data integrity
test("Candle preparation preserves original price and time", () => {
  const candleData = prepareCandleData(normalizedData);

  assert.equal(candleData.price, normalizedData.price);

  assert.equal(
    candleData.timestamp,
    normalizedData.timestamp
  );
});