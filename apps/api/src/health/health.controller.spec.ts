// Example behavior-driven test. Mirror this style for your service tests:
//   - Arrange / Act / Assert with descriptive names
//   - Test what the consumer cares about, not the implementation
//   - Mock collaborators (repositories), not Prisma directly

import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();
    controller = moduleRef.get(HealthController);
  });

  it('reports the service as ok with a non-negative uptime', () => {
    const result = controller.check();
    expect(result.status).toBe('ok');
    expect(result.uptime).toBeGreaterThanOrEqual(0);
  });
});
