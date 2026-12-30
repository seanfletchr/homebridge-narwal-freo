import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NarwalVacuum } from '../lib/vacuum.js';

function setup(connected = true) {
  const quiet = new Proxy({}, { get: () => () => {} });
  const status = new Proxy({}, { get: () => Error });
  const robot = { connected, sounds: 0, locate() { this.sounds++; } };
  const vacuum = new NarwalVacuum({
    api: { matter: { uuid: { generate: () => 'uuid' }, status, deviceTypes: {} } },
    log: quiet, robot, device: { deviceId: 'd' }, name: 'Freo', store: {}, save: () => {},
  });
  return { robot, identify: vacuum.accessory().handlers.identify.identify };
}

test('identify plays the locate sound once, and stopping it (time 0) plays nothing', async () => {
  const { robot, identify } = setup();
  await identify({ identifyTime: 15 });
  assert.equal(robot.sounds, 1);
  await identify({ identifyTime: 0 });
  assert.equal(robot.sounds, 1);
});

test('stopping an identify is not refused while the robot is offline', async () => {
  const { robot, identify } = setup(false);
  await assert.rejects(identify({ identifyTime: 15 }));
  await identify({ identifyTime: 0 });
  assert.equal(robot.sounds, 0);
});
