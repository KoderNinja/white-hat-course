"""Token bucket: each key gets `capacity` tokens, refilled at `rate` per second."""
import time


class TokenBucket:
    def __init__(self, capacity, rate, clock=time.monotonic):
        self.capacity, self.rate, self.clock = capacity, rate, clock
        self.state = {}                         # key -> (tokens, last_time)

    def allow(self, key) -> bool:
        now = self.clock()
        tokens, last = self.state.get(key, (self.capacity, now))
        tokens = min(self.capacity, tokens + (now - last) * self.rate)
        if tokens >= 1:
            self.state[key] = (tokens - 1, now)
            return True
        self.state[key] = (tokens, now)
        return False

    def retry_after(self, key) -> int:
        tokens, _ = self.state.get(key, (self.capacity, 0))
        return max(1, int((1 - tokens) / self.rate) + 1)
