const DEFAULT_HISTORY_LIMIT = 50;

function deepClone(value) {
  if (Array.isArray(value)) {
    return value.map((item) => deepClone(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, deepClone(nested)]),
    );
  }

  return value;
}

function normalizeTopic(topic) {
  if (typeof topic !== "string") {
    throw new TypeError("topic must be a string");
  }

  const trimmed = topic.trim();
  if (!trimmed) {
    throw new Error("topic must not be empty");
  }

  return trimmed;
}

function normalizeMeta(meta = {}) {
  return {
    actor: meta.actor ?? "system",
    source: meta.source ?? "unknown",
    tags: Array.isArray(meta.tags) ? [...meta.tags] : [],
    cursor: meta.cursor ?? null,
  };
}

function buildPublicRecord(record) {
  return {
    sequence: record.sequence,
    topic: record.topic,
    payload: deepClone(record.payload),
    meta: deepClone(record.meta),
    createdAt: record.createdAt,
  };
}

function createDeliveryEntry(slot, listener) {
  return {
    slot,
    listener,
    deliver(record) {
      listener(buildPublicRecord(record));
    },
  };
}

function pruneHistory(history, historyLimit) {
  if (historyLimit <= 0) {
    history.length = 0;
    return;
  }

  if (history.length <= historyLimit) {
    return;
  }

  history.splice(0, history.length - historyLimit);
}

function matchesTopic(slotTopic, eventTopic) {
  if (slotTopic === "*") {
    return true;
  }

  return slotTopic === eventTopic;
}

export function createIncidentHub(options = {}) {
  const historyLimit = Number.isFinite(options.historyLimit)
    ? Math.max(0, options.historyLimit)
    : DEFAULT_HISTORY_LIMIT;

  let nextSequence = 1;

  const history = [];
  const deliveriesByTopic = new Map();
  const topicOrder = [];

  function ensureDeliveries(topic) {
    if (!deliveriesByTopic.has(topic)) {
      deliveriesByTopic.set(topic, []);
      topicOrder.push(topic);
    }

    return deliveriesByTopic.get(topic);
  }

  function storeRecord(topic, payload, meta = {}) {
    const record = {
      sequence: nextSequence++,
      topic,
      payload,
      meta: normalizeMeta(meta),
      createdAt: new Date(2026, 0, 1, 0, 0, nextSequence).toISOString(),
    };

    history.push(record);
    pruneHistory(history, historyLimit);
    return record;
  }

  function deliver(record) {
    for (const topic of topicOrder) {
      const deliveries = deliveriesByTopic.get(topic) ?? [];
      for (const entry of deliveries) {
        if (!entry.slot.disposed && matchesTopic(entry.slot.topic, record.topic)) {
          entry.deliver(record);
        }
      }
    }
  }

  function subscribe(topic, listener, subscriptionOptions = {}) {
    const normalizedTopic = normalizeTopic(topic);
    if (typeof listener !== "function") {
      throw new TypeError("listener must be a function");
    }

    const slot = {
      topic: normalizedTopic,
      mode: subscriptionOptions.mode ?? "live",
      disposed: false,
      createdAtSequence: nextSequence,
      ttlTimer: null,
    };

    const entry = createDeliveryEntry(slot, listener);
    const deliveries = ensureDeliveries(normalizedTopic);
    deliveries.push(entry);

    if (Number.isFinite(subscriptionOptions.ttlMs) && subscriptionOptions.ttlMs > 0) {
      slot.ttlTimer = setTimeout(() => {
        slot.disposed = true;
      }, subscriptionOptions.ttlMs);
    }

    if (slot.mode === "audit" && subscriptionOptions.replayFromSequence != null) {
      const replay = snapshot({
        topic: normalizedTopic === "*" ? undefined : normalizedTopic,
        cursorSequence: subscriptionOptions.replayFromSequence,
        includeCursor: true,
      });

      for (const record of replay) {
        entry.deliver(record);
      }
    }

    return function unsubscribe() {
      slot.disposed = true;

      const index = deliveries.indexOf(listener);
      if (index >= 0) {
        deliveries.splice(index, 1);
      }
    };
  }

  function publish(topic, payload, meta = {}) {
    const normalizedTopic = normalizeTopic(topic);
    const record = storeRecord(normalizedTopic, payload, meta);
    deliver(record);
    return buildPublicRecord(record);
  }

  function snapshot(snapshotOptions = {}) {
    const normalizedTopic =
      snapshotOptions.topic == null ? null : normalizeTopic(snapshotOptions.topic);
    const cursorSequence = Number.isFinite(snapshotOptions.cursorSequence)
      ? snapshotOptions.cursorSequence
      : 0;
    const includeCursor = snapshotOptions.includeCursor === true;
    const limit = Number.isFinite(snapshotOptions.limit)
      ? Math.max(0, snapshotOptions.limit)
      : history.length;

    const selected = [];

    for (const record of history) {
      if (normalizedTopic && record.topic !== normalizedTopic) {
        continue;
      }

      if (includeCursor) {
        if (record.sequence <= cursorSequence) {
          continue;
        }
      } else if (record.sequence <= cursorSequence) {
        continue;
      }

      selected.push(buildPublicRecord(record));
    }

    if (limit === 0) {
      return [];
    }

    return selected.slice(-limit);
  }

  function metrics() {
    let listenerCount = 0;

    for (const topic of topicOrder) {
      listenerCount += (deliveriesByTopic.get(topic) ?? []).length;
    }

    return {
      listenerCount,
      historySize: history.length,
      topicCount: topicOrder.length,
      nextSequence,
    };
  }

  return Object.freeze({
    subscribe,
    publish,
    snapshot,
    metrics,
  });
}
