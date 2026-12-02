import { describe, expect, it } from 'vitest';
import { FULL_LOAD, ROOMY_LOAD, hotShardOf, solve, type Building, type Link } from './flow';

const ready = (n = 1) => Array.from({ length: n }, () => ({ buildLeftS: 0, buildTotalS: 5, down: false }));
const b = (id: string, type: string, instances = 1, params: Building['params'] = {}): Building => ({ id, type, params, instances: ready(instances) });
const link = (from: string, to: string): Link => ({ from, to });

describe('traffic in real time follows the connections', () => {
  it('answers every request when the path has room: clients → app server → database', () => {
    const flow = solve({ buildings: [b('api', 'appServer'), b('db', 'database')], links: [link('client', 'api'), link('api', 'db')] }, { rps: 150 });
    expect(flow.answered).toBeCloseTo(150);
    expect(flow.errors).toBe(0);
    expect(flow.edge['api>db']).toBeCloseTo(150);
  });

  it('drops what an app server instance cannot take (a medium one serves 200 req/s)', () => {
    const flow = solve({ buildings: [b('api', 'appServer'), b('db', 'database')], links: [link('client', 'api'), link('api', 'db')] }, { rps: 300 });
    expect(flow.drop.api).toBeCloseTo(100);
    expect(flow.errors).toBeCloseTo(1 / 3);
  });

  it('without a load balancer only the first instance gets traffic; with one, all of them share it', () => {
    const direct = solve({ buildings: [b('api', 'appServer', 2), b('db', 'database')], links: [link('client', 'api'), link('api', 'db')] }, { rps: 300 });
    expect(direct.drop.api).toBeCloseTo(100);
    const balanced = solve({ buildings: [b('lb', 'loadBalancer'), b('api', 'appServer', 2), b('db', 'database')],
      links: [link('client', 'lb'), link('lb', 'api'), link('api', 'db')] }, { rps: 300 });
    expect(balanced.errors).toBe(0);
  });

  it('a component with nowhere to send requests drops them (a dead end)', () => {
    const flow = solve({ buildings: [b('api', 'appServer'), b('db', 'database')], links: [link('client', 'api')] }, { rps: 100 });
    expect(flow.drop.api).toBeCloseTo(100);
    expect(flow.answered).toBe(0);
  });

  it('the cache answers its hits (TTL 60 s ≈ 67%) and sends only the misses on', () => {
    const flow = solve({ buildings: [b('api', 'appServer'), b('cache', 'cache', 1, { ttlS: 60 }), b('db', 'database')],
      links: [link('client', 'api'), link('api', 'cache'), link('cache', 'db')] }, { rps: 150 });
    expect(flow.edge['cache>db']).toBeCloseTo(50);
    expect(flow.answered).toBeCloseTo(150);
  });

  it('an instance still being built or down does not take traffic', () => {
    const api = b('api', 'appServer', 2);
    api.instances[0]!.down = true;
    api.instances[1]!.buildLeftS = 3;
    const flow = solve({ buildings: [b('lb', 'loadBalancer'), api, b('db', 'database')], links: [link('client', 'lb'), link('lb', 'api'), link('api', 'db')] }, { rps: 100 });
    expect(flow.drop.lb).toBeCloseTo(100);
  });

  it('latency grows as a component fills up', () => {
    const at = (rps: number) => solve({ buildings: [b('api', 'appServer'), b('db', 'database')], links: [link('client', 'api'), link('api', 'db')] }, { rps }).p95;
    expect(at(50)).toBeLessThan(at(190));
    expect(at(190)).toBeGreaterThan(200);
  });

  describe('Request Types: each type goes only where it can still be finished', () => {
    const mix = { watch: 0.6, job: 0.4 };
    // The cache takes watches only; the database takes watches and the results Workers write, but does not process jobs.
    const chapterOne = [b('api', 'appServer'), b('cache', 'cache', 1, { ttlS: 60 }), b('db', 'database')];
    const chapterOneLinks = [link('client', 'api'), link('api', 'cache'), link('cache', 'db'), link('api', 'db')];
    const withAsync = [...chapterOne, b('q', 'messageQueue'), b('w', 'worker')];
    const asyncLinks = [...chapterOneLinks, link('api', 'q'), link('q', 'w'), link('w', 'db')];

    it('two types from one app server take different paths: watches share the cache and the database, jobs go only to the queue', () => {
      const flow = solve({ buildings: withAsync, links: asyncLinks }, { rps: 100, mix });
      expect(flow.edge['api>cache']).toBeCloseTo(30); // half of the 60 watches
      expect(flow.edge['api>db']).toBeCloseTo(30); // the other half
      expect(flow.edge['api>q']).toBeCloseTo(40); // every job
      expect(flow.errors).toBe(0);
      expect(flow.answered).toBeCloseTo(100); // a job is answered when it enters the queue
    });

    it('a type with nowhere to go is dropped and counts as errors', () => {
      const flow = solve({ buildings: chapterOne, links: [link('client', 'api'), link('api', 'cache'), link('cache', 'db')] }, { rps: 100, mix });
      expect(flow.drop.api).toBeCloseTo(40); // the jobs: the cache does not take them
      expect(flow.errors).toBeCloseTo(0.4);
      expect(flow.answered).toBeCloseTo(60);
    });

    it('the database does not process jobs: a job sent straight to it has nowhere to go', () => {
      const flow = solve({ buildings: chapterOne, links: chapterOneLinks }, { rps: 100, mix });
      expect(flow.drop.api).toBeCloseTo(40);
      expect(flow.errors).toBeCloseTo(0.4);
    });

    it('looks past the next building: a type is not sent down a path that cannot finish it', () => {
      // Behind the balancer, app server "a" leads only to the cache, so jobs cannot be finished there.
      const flow = solve({ buildings: [b('lb', 'loadBalancer'), b('a', 'appServer'), b('c', 'appServer'), b('cache', 'cache'), b('db', 'database'), b('q', 'messageQueue'), b('w', 'worker')],
        links: [link('client', 'lb'), link('lb', 'a'), link('lb', 'c'), link('a', 'cache'), link('cache', 'db'), link('c', 'db'), link('c', 'q'), link('q', 'w'), link('w', 'db')] },
        { rps: 100, mix: { watch: 0.5, job: 0.5 } });
      expect(flow.edge['lb>a']).toBeCloseTo(25); // a share of the watches only
      expect(flow.edge['lb>c']).toBeCloseTo(25 + 50); // a share of the watches, and every job
      expect(flow.errors).toBe(0);
    });

    it('over capacity, every type is dropped in proportion', () => {
      const flow = solve({ buildings: withAsync, links: [link('client', 'api'), link('api', 'db'), link('api', 'q'), link('q', 'w'), link('w', 'db')] }, { rps: 400, mix: { watch: 0.5, job: 0.5 } });
      expect(flow.drop.api).toBeCloseTo(200); // an app server takes 200 req/s
      expect(flow.edge['api>db']).toBeCloseTo(100);
      expect(flow.edge['api>q']).toBeCloseTo(100);
    });

    it('without a mix, all traffic is the one default type and nothing changes', () => {
      const withMix = solve({ buildings: chapterOne, links: chapterOneLinks }, { rps: 100, mix: { watch: 1 } });
      const without = solve({ buildings: chapterOne, links: chapterOneLinks }, { rps: 100 });
      expect(withMix).toEqual(without);
      expect(without.edge['api>cache']).toBeCloseTo(50);
    });
  });

  describe('a queue answers at once and releases Messages to the Workers behind it', () => {
    const jobs = { job: 1 };
    const parts = (workers = 1) => [b('api', 'appServer'), b('q', 'messageQueue'), b('w', 'worker', workers), b('db', 'database')];
    const wired = [link('client', 'api'), link('api', 'q'), link('q', 'w'), link('w', 'db')];

    it('releases at the Workers total capacity (a medium Worker takes 4 jobs/s) and keeps the rest as Backlog', () => {
      const flow = solve({ buildings: parts(), links: wired }, { rps: 10, mix: jobs });
      expect(flow.answered).toBeCloseTo(10);
      expect(flow.release.q).toBeCloseTo(4);
      expect(flow.carried.backlog.q).toBeCloseTo(6);
      expect(flow.edge['q>w']).toBeCloseTo(4);
      expect(flow.edge['w>db']).toBeCloseTo(4);
    });

    it('spreads Messages over every serving Worker instance without a load balancer', () => {
      const flow = solve({ buildings: parts(3), links: wired }, { rps: 10, mix: jobs }, { backlog: { q: 0 } });
      expect(flow.releaseCapacity.q).toBeCloseTo(12);
      expect(flow.carried.backlog.q).toBe(0);
      expect(flow.load.w).toBeCloseTo(10 / 12);
    });

    it('keeps releasing after the users are gone, until the Backlog is empty', () => {
      const flow = solve({ buildings: parts(), links: wired }, { rps: 0, mix: jobs }, { backlog: { q: 6 } });
      expect(flow.release.q).toBeCloseTo(4);
      expect(flow.carried.backlog.q).toBeCloseTo(2);
      expect(solve({ buildings: parts(), links: wired }, { rps: 0, mix: jobs }, flow.carried).carried.backlog.q).toBe(0);
    });

    it('with no Worker serving nothing is released and the Backlog only grows', () => {
      const workers = parts();
      workers[2]!.instances[0]!.down = true;
      const flow = solve({ buildings: workers, links: wired }, { rps: 10, mix: jobs, dt: 0.5 }, { backlog: { q: 5 } });
      expect(flow.release.q).toBe(0);
      expect(flow.releaseCapacity.q).toBe(0);
      expect(flow.carried.backlog.q).toBeCloseTo(10);
      expect(flow.errors).toBe(0);
    });

    it('Messages a Worker cannot take go back to the queue: none is ever lost', () => {
      // Half the jobs come straight from the app server, so the Worker (4 jobs/s) is shared and cannot take everything released.
      const flow = solve({ buildings: parts(), links: [...wired, link('api', 'w')] }, { rps: 10, mix: jobs });
      // 5 jobs/s reach the queue, 4 are released, and the Worker takes 4/9 of the 9 jobs/s it receives: the rest return.
      expect(flow.carried.backlog.q).toBeCloseTo(1 + 4 * (5 / 9), 2);
    });

    it('what the database drops after the queue is not the users error: the job was already answered', () => {
      const slowDb = [...parts(8)];
      slowDb[3] = b('db', 'database'); // 8 connections serve 400 req/s
      const flow = solve({ buildings: slowDb, links: [...wired, link('api', 'db')] }, { rps: 20, mix: { watch: 0.5, job: 0.5 } }, { backlog: { q: 100 } });
      expect(flow.errors).toBe(0);
    });
  });
});

describe('the Hot Shard among the Shards of a building', () => {
  it('is the busiest Shard when it is nearly full while another still has room', () => {
    expect(hotShardOf([1, 0.3, 0.2])).toBe(0);
    expect(hotShardOf([0.4, 0.95])).toBe(1);
  });

  it('is none when every Shard is full (the answer is more Shards), when none is full, or when there is only one Shard', () => {
    expect(hotShardOf([1, 1, 0.95])).toBeNull();
    expect(hotShardOf([0.6, 0.5, 0.2])).toBeNull();
    expect(hotShardOf([1])).toBeNull();
    expect(hotShardOf(undefined)).toBeNull();
  });

  it('uses the same thresholds as the load bars: full from 90%, roomy under 70%', () => {
    expect(hotShardOf([FULL_LOAD, ROOMY_LOAD - 0.01])).toBe(0);
    expect(hotShardOf([FULL_LOAD - 0.01, 0.1])).toBeNull();
    expect(hotShardOf([1, ROOMY_LOAD])).toBeNull();
  });

  it('weighs requests by their effort and feed read cost on Shards too', () => {
    // 100 feed reads/s with fan-out on read (20 reads each = 2000 reads/s) across two small Shards (400 reads/s each).
    const flow = solve(
      { buildings: [b('api', 'appServer'), b('db', 'database', 2)], links: [link('client', 'api'), link('api', 'db')] },
      { rps: 100, mix: { readFeed: 1 }, shardKeys: { userId: [0.5, 0.5] }, feed: { subscription: 'feed', followers: 30, follows: 20 } },
    );
    expect(flow.shards.db).toEqual([1, 1]);
    expect(flow.answered).toBeCloseTo(40); // 800 reads/s capacity / 20 reads per feed
    expect(flow.drop.db).toBeCloseTo(60);
  });

  it('keeps fan-out on read while the Feed Worker is still being built, and never puts dropped feed writes into a Message Queue', () => {
    const wf = b('wf', 'worker', 2, { subscription: 'feed' });
    wf.instances.forEach(i => { i.buildLeftS = 4; });
    const buildingFlow = solve(
      { buildings: [b('api', 'appServer'), b('db', 'database'), b('t', 'topic'), wf], links: [link('client', 'api'), link('api', 'db'), link('api', 't'), link('t', 'wf'), link('wf', 'db')] },
      { rps: 50, mix: { post: 0.1, readFeed: 0.9 }, subscriptions: ['feed'], feed: { subscription: 'feed', followers: 30, follows: 20 } },
    );
    expect(buildingFlow.fanOutOnWrite).toBe(false);
    expect(buildingFlow.feedReadCost).toBe(20);

    // Once serving, flooded feed writes stay owed to the Feed Subscription (and the Partitions that released them) instead of entering an unrelated Message Queue.
    const flooded = solve(
      { buildings: [b('api', 'appServer'), b('db', 'database'), b('q', 'messageQueue'), b('t', 'topic', 1, { partitions: 2, partitionKey: 'skewed' }), b('wf', 'worker', 2, { subscription: 'feed' })],
        links: [link('client', 'api'), link('api', 'db'), link('api', 't'), link('t', 'wf'), link('wf', 'db')] },
      { rps: 10, mix: { post: 1 }, subscriptions: ['feed'], partitionKeys: { skewed: [0.9, 0.1] }, feed: { subscription: 'feed', followers: 100, follows: 20 } },
    );
    expect(flooded.carried.backlog.q ?? 0).toBe(0);
    expect(flooded.carried.subBacklog.feed).toBeCloseTo(6);
    expect(flooded.carried.partBacklog['t|feed']![0]!).toBeCloseTo(5.8);
    expect(flooded.carried.partBacklog['t|feed']![1]!).toBeCloseTo(0.2);
  });
});
